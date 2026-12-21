import {validateAnnualState as validateState} from './annual-state-validation.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {createHash} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {createInterface} from 'node:readline'
import {open,readFile,rename,rm,mkdtemp} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {encodeConservationCheckpoint,decodeConservationCheckpoint} from '../engine/src/engine/conservation-storage.mjs'
import {commitAnnualTileAgriculture} from './annual-tile-agriculture.mjs'
const digest=s=>createHash('sha256').update(s,'utf8').digest('hex')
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
// Disk-only version 2. Keep v1 string codecs and old saves compatible.
// Each record is checksummed in order; no single string contains the entire
// world and all annual fingerprints. Chunk root and entity arrays separately.
const STREAM_MAGIC='CIVITAS-ANNUAL-2\n'
async function writeStreamCheckpoint(file,state){
 const {world,metadata,ledger}=validateState(state)
 const cp=ledger.checkpoint(),hash=createHash('sha256')
 await file.writeFile(STREAM_MAGIC,'utf8')
 const emit=async row=>{const line=JSON.stringify(row)+'\n';hash.update(line,'utf8');await file.writeFile(line,'utf8')}
 const root={},arrays=[],entities={}
 for(const [k,v] of Object.entries(world)){
  if(k==='entities'&&v&&typeof v==='object'&&!Array.isArray(v)){
   for(const [name,value] of Object.entries(v))if(Array.isArray(value))arrays.push(['entity',name,value]);else entities[name]=value
   root.entities=entities
  }else if(Array.isArray(v))arrays.push(['world',k,v])
  else root[k]=v
 }
 await emit(['header',root,metadata,encodeConservationCheckpoint({checkpoint:()=>({...cp,journal:[]})}),cp.journal.length,arrays.map(([scope,k,v])=>[scope,k,v.length])])
 for(const [scope,k,rows] of arrays)for(let i=0;i<rows.length;i+=256)await emit(['rows',scope,k,rows.slice(i,i+256)])
 for(const entry of cp.journal)await emit(['journal',entry])
 const checksum=hash.digest('hex')
 await file.writeFile(JSON.stringify(['sha256',checksum])+'\n','utf8')
 return checksum
}
// The state was semantically validated before writing. Verify the entire
// staged stream against the independently retained writer digest without
// constructing a second full world while the opening state is resident.
async function verifyWrittenStream(path,expected){
 const input=createReadStream(path,{encoding:'utf8'}),lines=createInterface({input,crlfDelay:Infinity})
 const hash=createHash('sha256');let first=true,footer=false
 try{
  for await(const line of lines){
   if(first){first=false;if(line!==STREAM_MAGIC.trimEnd())throw Error('invalid stream header');continue}
   if(footer)throw Error('trailing checkpoint record')
   if(line.startsWith('["sha256",')){
    const row=JSON.parse(line)
    if(row.length!==2||row[1]!==expected||hash.digest('hex')!==expected)throw RangeError('combined checkpoint checksum mismatch')
    footer=true
   }else hash.update(line+'\n','utf8')
  }
  if(!footer)throw Error('incomplete stream checkpoint')
 }finally{lines.close();input.destroy()}
}
async function readStreamCheckpoint(path){
 const input=createReadStream(path,{encoding:'utf8'}),lines=createInterface({input,crlfDelay:Infinity})
 const hash=createHash('sha256'),arrays=new Map(),journal=[]
 let header=null,footer=false,first=true
 try{
  for await(const line of lines){
   if(first){first=false;if(line!==STREAM_MAGIC.trimEnd())throw Error('invalid stream header');continue}
   if(footer)throw Error('trailing checkpoint record')
   const row=JSON.parse(line)
   if(!Array.isArray(row))throw Error('invalid checkpoint record')
   if(row[0]==='sha256'){
    if(row.length!==2||row[1]!==hash.digest('hex'))throw RangeError('combined checkpoint checksum mismatch')
    footer=true;continue
   }
   hash.update(line+'\n','utf8')
   if(!header){
    if(row[0]!=='header'||row.length!==6||!row[1]||!row[2]||Object.hasOwn(row[2],'world')||Object.hasOwn(row[2],'ledgerCheckpoint')||!Number.isSafeInteger(row[4])||row[4]<0||!Array.isArray(row[5]))throw Error('invalid stream checkpoint header')
    header=row
    for(const spec of row[5]){
     if(!Array.isArray(spec)||spec.length!==3)throw Error('invalid array declaration')
     const [scope,k,n]=spec,obj=scope==='world'?row[1]:scope==='entity'?row[1].entities:null,key=JSON.stringify([scope,k])
     if(!obj||typeof k!=='string'||['__proto__','constructor','prototype'].includes(k)||Object.hasOwn(obj,k)||arrays.has(key)||!Number.isSafeInteger(n)||n<0)throw Error('invalid array declaration')
     obj[k]=[];arrays.set(key,{rows:obj[k],n})
    }
   }else if(row[0]==='rows'){
    const a=arrays.get(JSON.stringify(row.slice(1,3))),v=row[3]
    if(row.length!==4||!a||!Array.isArray(v)||!v.length||v.length>256||a.rows.length+v.length>a.n)throw Error('invalid checkpoint array chunk')
    a.rows.push(...v)
   }else if(row[0]==='journal'){
    if(row.length!==2||journal.length>=header[4])throw Error('invalid checkpoint journal length')
    journal.push(row[1])
   }else throw Error('unknown checkpoint record')
  }
  if(!header||!footer||journal.length!==header[4]||[...arrays.values()].some(a=>a.rows.length!==a.n))throw Error('incomplete stream checkpoint')
  const base=decodeConservationCheckpoint(header[3]).checkpoint()
  if(base.journal.length)throw Error('unexpected header journal')
  const ledger=ConservationLedger.restore({...base,journal})
  const state={...header[2],world:header[1],ledgerCheckpoint:ledger.checkpoint()}
  validateState(state)
  return state
 }finally{lines.close();input.destroy()}
}
export async function loadAnnualCheckpoint(path){
 const fd=await open(path,'r');const prefix=Buffer.alloc(STREAM_MAGIC.length)
 let bytesRead
 try{({bytesRead}=await fd.read(prefix,0,prefix.length,0))}finally{await fd.close()}
 return bytesRead===prefix.length&&prefix.toString('utf8')===STREAM_MAGIC?readStreamCheckpoint(path):decodeAnnualCheckpoint(await readFile(path,'utf8'))
}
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
 const stream=state.world?.tiles?.length>512||state.ledgerCheckpoint?.journal?.length>200
 const serialized=stream?null:encodeAnnualCheckpoint(state)
 const staging=await mkdtemp(join(dirname(path),'.annual-state-'))
 const temp=join(staging,'checkpoint.json')
 try{
  const file=await open(temp,'wx',0o600)
  let checksum
  try{if(stream)checksum=await writeStreamCheckpoint(file,state);else await file.writeFile(serialized,'utf8');await file.sync()}finally{await file.close()}
  if(stream)await verifyWrittenStream(temp,checksum);else await loadAnnualCheckpoint(temp)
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
