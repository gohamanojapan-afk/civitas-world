import {createHash} from 'node:crypto'
import {open,readFile,rename,rm,mkdtemp} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {encodeConservationCheckpoint,decodeConservationCheckpoint} from '../engine/src/engine/conservation-storage.mjs'
import {count,fraction} from '../engine/src/models/numeric.mjs'
import {validateAnnualResources} from './annual-resources.mjs'
import {validateAnnualPopulationGroups} from './annual-population-groups.mjs'
import {validatePrototypeRegions} from './prototype-international.mjs'
import {validatePrototypeInvestment} from './prototype-investment.mjs'
import {validatePrototypeCivilizationHistory} from './prototype-civilization-history.mjs'
import {validatePrototypeScience} from './prototype-science.mjs'
import {validatePrototypeSettlements} from './prototype-settlements.mjs'
import {validatePrototypePartySupport} from './prototype-party-support.mjs'
import {validatePrototypeEnterprises} from './prototype-enterprises.mjs'
import {validatePrototypeFinance} from './prototype-finance.mjs'
import {validateAnnualSocialProfiles} from './annual-social.mjs'
import {commitAnnualTileAgriculture} from './annual-tile-agriculture.mjs'
const digest=s=>createHash('sha256').update(s,'utf8').digest('hex')
// The world and additional state fields use a lossless JSON subset.
// Ledger Map/BigInt fields use the existing exact ledger codec.
function jsonValue(v,ancestors=new Set()){
 if(v===null||typeof v==='boolean'||typeof v==='string')return
 if(typeof v==='number'&&Number.isFinite(v)&&!Object.is(v,-0))return
 if(typeof v!=='object'||ancestors.has(v))throw new TypeError('non-JSON state or cycle')
 ancestors.add(v)
 if(Array.isArray(v)){
  if(Reflect.ownKeys(v).length!==v.length+1)throw new TypeError('sparse or extended array')
  for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));if(!d||!Object.hasOwn(d,'value'))throw new TypeError('invalid array entry');jsonValue(d.value,ancestors)}
 }else{
  if(Object.getPrototypeOf(v)!==Object.prototype)throw new TypeError('non-JSON state object')
  for(const k of Reflect.ownKeys(v)){const d=Object.getOwnPropertyDescriptor(v,k);if(typeof k!=='string'||!d.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('non-JSON state property');jsonValue(d.value,ancestors)}
 }
 ancestors.delete(v)
}
function validateState(state){
 const {world,ledgerCheckpoint,...metadata}=state
 jsonValue({world,...metadata})
 count(world?.year,'world year')
 if(!Array.isArray(world.tiles)||!world.tiles.length)throw new RangeError('world tiles required')
 const ids=new Set()
 for(const t of world.tiles){if(typeof t.id!=='string'||!t.id||ids.has(t.id))throw new RangeError('invalid tile ID');ids.add(t.id);if(t.environment&&Object.hasOwn(t.environment,'fertility'))fraction(t.environment.fertility,'historical fertility');if(Object.hasOwn(t,'politicalFrontier'))fraction(t.politicalFrontier,'historical frontier');if(Object.hasOwn(t,'technologyAdoption')){if(!t.technologyAdoption||Array.isArray(t.technologyAdoption)||typeof t.technologyAdoption!=='object')throw new RangeError('invalid adoption state');for(const value of Object.values(t.technologyAdoption))fraction(value,'historical adoption')}}
 const ledger=ConservationLedger.restore(ledgerCheckpoint)
 const snap=ledger.snapshot(),active=new Set([...snap.population.keys(),...snap.food.keys()])
 validateAnnualResources(world,snap)
 validateAnnualPopulationGroups(world,snap)
 validateAnnualSocialProfiles(world)
 validatePrototypeFinance(world,snap)
 validatePrototypeEnterprises(world,snap)
 validatePrototypePartySupport(world)
 validatePrototypeSettlements(world,snap.population)
 validatePrototypeScience(world)
 validatePrototypeCivilizationHistory(world)
 validatePrototypeInvestment(world)
 validatePrototypeRegions(world)
 const tiles=new Map(world.tiles.map(t=>[t.id,t]))
 for(const id of active){if(!tiles.has(id)||!snap.population.has(id)||!snap.food.has(id))throw new RangeError('inconsistent tile ledger');fraction(tiles.get(id).environment?.fertility,'historical fertility')}
 let prior=null
 for(const [id] of ledgerCheckpoint.journal)if(id.startsWith('tile-agriculture:')){
  const suffix=id.slice('tile-agriculture:'.length),year=Number(suffix)
  if(!/^(0|[1-9][0-9]*)$/.test(suffix)||!Number.isSafeInteger(year)||year>=world.year||(prior!==null&&year!==prior+1))throw new RangeError('inconsistent annual journal')
  prior=year
 }
 if(prior!==null&&prior!==world.year-1)throw new RangeError('world year does not match annual journal')
 return {world,metadata,ledger}
}
export function encodeAnnualCheckpoint(state){
 const {world,metadata,ledger}=validateState(state)
 const content=JSON.stringify({version:1,world,metadata,ledger:encodeConservationCheckpoint(ledger)})
 return JSON.stringify({content,sha256:digest(content)})
}
export function decodeAnnualCheckpoint(serialized){
 const {content,sha256}=JSON.parse(serialized)
 if(typeof content!=='string'||sha256!==digest(content))throw new RangeError('combined checkpoint checksum mismatch')
 const payload=JSON.parse(content)
 if(payload.version!==1||!payload.metadata||Object.hasOwn(payload.metadata,'world')||Object.hasOwn(payload.metadata,'ledgerCheckpoint'))throw new RangeError('unsupported combined checkpoint')
 const state={...payload.metadata,world:payload.world,ledgerCheckpoint:decodeConservationCheckpoint(payload.ledger).checkpoint()}
 validateState(state)
 return state
}
export async function loadAnnualCheckpoint(path){return decodeAnnualCheckpoint(await readFile(path,'utf8'))}
// A cooperating single-writer lock protects read/check/compute/write against
// concurrent commits. A stale lock after process death requires explicit recovery.
// POSIX same-directory rename plus file/directory sync; after a sync error
// following rename, reload before retrying because commit may already be visible.
async function locked(path,fn){
 const lock=path+'.lock'
 const fd=await open(lock,'wx',0o600)
 try{return await fn()}finally{try{await fd.close()}finally{await rm(lock)}}
}
async function replace(path,state){
 const serialized=encodeAnnualCheckpoint(state)
 const staging=await mkdtemp(join(dirname(path),'.annual-state-'))
 const temp=join(staging,'checkpoint.json')
 try{
  const file=await open(temp,'wx',0o600)
  try{await file.writeFile(serialized,'utf8');await file.sync()}finally{await file.close()}
  await loadAnnualCheckpoint(temp)
  await rename(temp,path)
  const directory=await open(dirname(path),'r')
  try{await directory.sync()}finally{await directory.close()}
 }finally{await rm(staging,{recursive:true,force:true})}
}
export async function initializeAnnualCheckpoint(path,state){
 return locked(path,async()=>{
  try{await readFile(path);throw new RangeError('checkpoint already exists')}catch(e){if(e.code!=='ENOENT')throw e}
  await replace(path,state)
 })
}
export async function commitStoredAnnualTick(path,expectedYear,requests,transfers=[],economy={},environment={},dynamics={},populationPlan=undefined,socialPolicy={}){
 return locked(path,async()=>{
  const state=await loadAnnualCheckpoint(path)
  const result=commitAnnualTileAgriculture(state,expectedYear,requests,transfers,economy,environment,dynamics,populationPlan,socialPolicy)
  await replace(path,result.state)
  return result
 })
}

/** Commit a consecutive batch under one writer lock, with exact yearly
 * controller transactions and one durable checkpoint at the end.
 * A failed year leaves the opening disk checkpoint intact. */
export async function commitStoredAnnualBatch(path,years,planYear){
 count(years,'years')
 if(years<1||typeof planYear!=='function')throw new RangeError('positive batch and planner required')
 return locked(path,async()=>{
  let started=performance.now(),state=await loadAnnualCheckpoint(path)
  const profile={years,loadMs:performance.now()-started,planMs:0,commitMs:0,saveMs:0}
  for(let i=0;i<years;i++){
   started=performance.now()
   const p=planYear(state)
   profile.planMs+=performance.now()-started
   started=performance.now()
   state=commitAnnualTileAgriculture(state,state.world.year,p.requests,p.transfers,p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy).state
   profile.commitMs+=performance.now()-started
  }
  started=performance.now()
  await replace(path,state)
  profile.saveMs=performance.now()-started
  return {state,profile}
 })
}
