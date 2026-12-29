import assert from 'node:assert/strict'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {resolveContinuation} from '../codex/src/independent-war-continuation.mjs'
import {evaluateRealignment,applyAcceptedAffiliation} from '../codex/src/independent-war-affiliation.mjs'
let checks=0,maxPopulationResidual=0
const eq=(a,b)=>{assert.deepEqual(a,b);checks++}
const ok=x=>{assert.ok(x);checks++}
const bad=f=>{assert.throws(f,RangeError);checks++}
const territory=new WarTerritoryLedger({polities:[
  {id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'},{id:'D',overlord:'C'}],
tiles:[{id:'a',owner:'A'},{id:'b',owner:'B'},{id:'c',owner:'C'},{id:'d',owner:'D'},{id:'x',owner:'A'}]})
const population=new WarPopulationLedger(['a','b','c','d','x'].map(id=>({id,population:100})))
population.mobilize({id:'q',origin:'c',population:20,sm:.5})
population.recordRemaining('q',12)
population.markReturning('q')
const pending=population.snapshot()
population.returnHome('q')
const returned=population.snapshot()
const ownership=territory.snapshot()
const base={ownership,occupied:['x'],actor:'A',enemyRoot:'B',target:'C'}
const real={...base,population:returned,campaignGroupIds:['q'],defeated:true,negotiating:true,lossesPosted:true,
 current:{polity:'B',expected:20,distance:10},alternative:{polity:'A',expected:10,distance:1}}
const original=structuredClone(real)
const verify=(r,source,expectedTarget,expectedParent)=>{
  eq(r.ownership.tiles,ownership.tiles)
  const next=new WarTerritoryLedger(r.ownership)
  for(const p of ownership.polities)eq(next.directOverlord(p.id),p.id===expectedTarget?expectedParent:p.overlord)
  eq(new Set(r.occupied).size,r.occupied.length)
  for(const s of source.settlements){
    ok([s.civilian,s.military,s.dead].every(x=>Number.isFinite(x)&&x>=0))
    const residual=Math.abs(s.initial+s.externalNet-s.civilian-s.military-s.dead)
    maxPopulationResidual=Math.max(maxPopulationResidual,residual);ok(residual<1e-9)
  }
  eq(population.snapshot(),returned)
  eq(territory.snapshot(),ownership)
}
const scenarios=[]
let r=evaluateRealignment(real)
eq(r.status,'realigned');eq(r.scores,{current:0,alternative:10});eq(r.ended,false);eq(r.occupied,['x'])
eq(returned.settlements.find(s=>s.id==='c').dead,8)
verify(r,returned,'C','A');eq(real,original);scenarios.push({name:'realignment-after-return',status:r.status})
const tie=evaluateRealignment({...real,current:{polity:'B',expected:10,distance:1}})
const wait=evaluateRealignment({...real,population:pending})
const early=evaluateRealignment({...real,lossesPosted:false})
eq(tie.status,'unchanged');eq(wait.status,'awaiting-return');eq(early.status,'ineligible')
for(const [s,p] of [[tie,returned],[wait,pending],[early,returned]])verify(s,p,'C','B')
bad(()=>evaluateRealignment({...real,campaignGroupIds:['q','q']}))
eq(real,original);scenarios.push({name:'realignment-boundary',statuses:[tie.status,wait.status,early.status]})
const resolve=tile=>resolveContinuation({demands:[tile],candidates:[]},[{tile,accepted:true}])
const accept={...base,acceptedTile:'c',resolution:resolve('c')}
const acopy=structuredClone(accept)
r=applyAcceptedAffiliation(accept)
eq(r.status,'affiliated');eq(r.ended,false);eq(r.occupied,['c','d','x']);eq(r.added,['c','d'])
verify(r,returned,'C','A');eq(accept,acopy)
bad(()=>applyAcceptedAffiliation({...accept,ownership:r.ownership,occupied:r.occupied}))
bad(()=>applyAcceptedAffiliation({...accept,target:'D'}))
scenarios.push({name:'subordinate-acceptance',added:r.added,ended:r.ended})
const rootEvent={...base,target:'B',acceptedTile:'b',resolution:resolve('b')}
const rootCopy=structuredClone(rootEvent)
r=applyAcceptedAffiliation(rootEvent)
eq(r.ended,true);eq(r.occupied,['b','c','d','x']);eq(r.added,['b','c','d'])
verify(r,returned,'B','A');eq(rootEvent,rootCopy)
scenarios.push({name:'root-acceptance',added:r.added,ended:r.ended})
console.log(JSON.stringify({stage:'WAR-07e',policy:'V1',conditions:scenarios.length,checks,maxPopulationResidual,scenarios},null,2))
