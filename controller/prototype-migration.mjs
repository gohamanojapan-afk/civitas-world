// SM03 §§16–19: voluntary, adjacent-tile moves, completed within the annual
// step. Admission is conservative: same sovereign or both unowned, not an
// inferred immigration right from a trade treaty. No forced evacuation.
import {localMarketAttraction} from './prototype-household-economy.mjs'
import {migrationPush,migrationDestinationUtility,constrainedMigration,stochasticPopulationRound} from '../engine/src/models/sm03.mjs'
import {proportionalIntegerAllocation} from '../engine/src/models/sm08.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const pair=(a,b)=>JSON.stringify([a,b].sort())
export function planPrototypeMigration(world,ledger){
 const groups=world.entities.populationGroups,byTile=new Map(),byId=new Map(world.tiles.map(t=>[t.id,t])),population=new Map(ledger.population),copies=new Map(),moves=[],operations=[]
 for(const g of groups){if(!byTile.has(g.tileId))byTile.set(g.tileId,[]);byTile.get(g.tileId).push(g)}
 const physical=world.prototypeTransportLinks===undefined?null:new Map(world.prototypeTransportLinks.map(r=>[r.id,r.capacity]))
 const war=new Set((world.entities.wars??[]).filter(x=>x.status==='active').flatMap(x=>x.parties)),usedCapacity=new Map()
 const values=t=>[t.annualSocial.prosperity,Number(!t.annualSocial.foodDisrupted),war.has(t.legalOwnerId)?0:1,t.annualSocial.government.institutionTrust]
 const utility=(t,cost)=>world.prototypeHouseholdEconomy&&world.year>0?migrationDestinationUtility([...values(t),localMarketAttraction(world,t)],[.30,.30,.20,.10,.10],cost):migrationDestinationUtility(values(t),[.35,.35,.20,.10],cost)
 const copy=g=>{if(!copies.has(g.id))copies.set(g.id,{...g,cohorts:[...g.cohorts]});return copies.get(g.id)}
 for(const t of world.tiles){
  const n=ledger.population.get(t.id),p=t.annualSocial
  if(!n||!p)continue
  const push=migrationPush([1-p.prosperity,0,Number(p.foodDisrupted),0,Number(war.has(t.legalOwnerId)),0,0,0],[.25,0,.45,0,.30,0,0,0])
  const home=utility(t,0),choices=[{tile:t,score:home,capacity:0}]
  for(const id of t.neighbors){
   const u=byId.get(id);if(!u||!u.neighbors.includes(t.id)||u.legalOwnerId!==t.legalOwnerId||!u.annualSocial)continue
   const key=pair(t.id,id),limit=physical===null?20:Math.floor((physical.get(key)??0)/10000),capacity=Math.max(0,limit-(usedCapacity.get(key)??0)),score=utility(u,.05)
   if(capacity>0&&score>home+.1)choices.push({tile:u,score,capacity,key})
  }
  if(choices.length===1)continue
  // Softmax including remaining at home; equal provisional temperature .2.
  const max=Math.max(...choices.map(c=>c.score)),weights=choices.map(c=>Math.exp((c.score-max)/.2))
  let remaining=draw(world.seed,world.year,t.id,'migration-destination')*weights.reduce((a,b)=>a+b,0),choice=choices.at(-1)
  for(let i=0;i<choices.length;i++){remaining-=weights[i];if(remaining<0){choice=choices[i];break}}
  if(choice.tile===t)continue
  const desired=stochasticPopulationRound(n*.03*push,draw(world.seed,world.year,t.id,'migration-volume')),admission=Math.max(0,Math.floor(choice.tile.historicalLandKm2*100)-(population.get(choice.tile.id)??0)),amount=constrainedMigration(desired,choice.capacity,n,admission)
  if(!amount)continue
  const origin=byTile.get(t.id),destination=byTile.get(choice.tile.id)
  if(!origin||!destination)throw Error('migration group registry')
  const split=proportionalIntegerAllocation(amount,origin.map(g=>g.population))
  for(const [i,g] of origin.entries()){
   const count=split[i];if(!count)continue
   const to=destination.find(x=>x.sex===g.sex);if(!to)throw Error('migration group sex mismatch')
   const cohorts=proportionalIntegerAllocation(count,g.cohorts),a=copy(g),b=copy(to)
   a.population-=count;b.population+=count
   for(let j=0;j<cohorts.length;j++){a.cohorts[j]-=cohorts[j];b.cohorts[j]+=cohorts[j]}
   if(a.cohorts.some(x=>x<0))throw Error('migration overdraw')
   moves.push({from:g.id,to:to.id,amount:count,cohorts})
  }
  population.set(t.id,population.get(t.id)-amount);population.set(choice.tile.id,population.get(choice.tile.id)+amount)
  usedCapacity.set(choice.key,(usedCapacity.get(choice.key)??0)+amount)
  operations.push({kind:'movePopulation',from:t.id,to:choice.tile.id,amount})
 }
 return {operations,moves,population,groups:groups.map(g=>copies.get(g.id)??g)}
}
export function recordPrototypeMigration(world,operations){
 const tiles=new Map(world.tiles.map(t=>[t.id,t]))
 for(const op of operations){
  const eventId=JSON.stringify(['voluntary-migration',op.from,op.to,world.year]),regionIds=[...new Set([tiles.get(op.from).regionId,tiles.get(op.to).regionId].filter(Boolean))]
  world.annualChronicle.push({...describeHistoricalEvent({eventId,start:world.year,end:world.year,fields:['population'],regionIds,affectedRegionIds:regionIds,subjectIds:[op.from,op.to]}),kind:'voluntary-migration',population:op.amount,assessmentModel:'SM03 §§16–19'})
 }
}
