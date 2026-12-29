import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {WarPauseSync} from '../codex/src/independent-war-pause-sync.mjs'
import {evaluateContinuation,resolveContinuation} from '../codex/src/independent-war-continuation.mjs'
import {applyAcceptedAffiliation} from '../codex/src/independent-war-affiliation.mjs'
import {WarReturnSync} from '../codex/src/independent-war-return-sync.mjs'

let maxPopulationResidual=0
const scenarios=[]
const ids=['a','b','c','x']
const adjacency=[['a','b'],['b','c'],['a','x']]
const edges=[{i:'a',j:'b',distanceKm:40},{i:'b',j:'c',distanceKm:20},{i:'a',j:'x',distanceKm:80}]
const distance=(a,b)=>a===b?0:1
function conserve(p){
  for(const s of p.snapshot().settlements){
    const residual=Math.abs(s.initial+s.externalNet-s.civilian-s.military-s.dead)
    maxPopulationResidual=Math.max(maxPopulationResidual,residual)
    assert.ok(residual<1e-9&&[s.civilian,s.military,s.dead].every(n=>Number.isFinite(n)&&n>=0))
  }
}
function setup(){
  const territory=new WarTerritoryLedger({polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'}],
    tiles:ids.map(id=>({id,owner:id==='c'?'C':id==='b'?'B':'A'}))})
  const population=new WarPopulationLedger(ids.map(id=>({id,population:100})))
  const priority=new WarPriorityLedger({territory,population,adjacency,capacities:ids.map(tile=>({tile,available:100}))})
  priority.recordStart({warId:'w',actor:'A',target:'B',allocations:[
    {tile:'a',side:'actor',population:40},{tile:'x',side:'actor',population:20},{tile:'c',side:'target',population:12}]})
  for(const [id,origin,n,sm] of [['main','a',40,.5],['support','x',20,.75],['guard','c',12,.25]])population.mobilize({id,origin,population:n,sm})
  population.recordStrength('main',18);population.recordStrength('guard',2);population.markReturning('guard')
  const pause=new WarPauseSync({territory,population,priority:priority.snapshot(),warId:'w',
    campaigns:[{warId:'w',status:'continuing',groupIds:['main','support','guard']}],
    battle:{id:'battle',day:363,outcome:'attacker-won',tile:'b',defender:'B',acquirer:'A'},adjacency,
    positions:[{id:'main',motion:'stationary',tile:'b'},{id:'support',motion:'outbound',tile:'x',nextTile:'a',remainingDays:2},
      {id:'guard',motion:'returning',tile:'b',nextTile:'c',remainingDays:1}]})
  pause.rollover(365);pause.addGroup({warId:'w',id:'extra',origin:'a',population:8,sm:.25})
  const ready=pause.snapshot(367)
  const sync=new WarReturnSync({population,campaigns:pause.campaigns(),locks:pause.yearState().locks,day:367,legacyPriority:priority})
  const routes=[{id:'main',travelled:['a','b'],speedKmPerDay:20},{id:'support',travelled:['x','a'],speedKmPerDay:20},
    {id:'guard',travelled:['c'],speedKmPerDay:20},{id:'extra',travelled:['a'],speedKmPerDay:20}]
  const ev=evaluateContinuation({pause:ready,occupied:ready.occupied,adjacency,mainId:'main',distance,
    plans:[{tile:'c',localDefense:5,attackIds:['main','support','extra'],defenseIds:[]}]})
  const decision=applyAcceptedAffiliation({ownership:ready.ownership,occupied:ready.occupied,actor:'A',enemyRoot:'B',target:'B',
    acceptedTile:'c',resolution:resolveContinuation(ev,[{tile:'c',accepted:true}])})
  assert.equal(decision.ended,true)
  const end={warId:'w',eventId:'end',day:367,decision,positions:ready.positions,routes,edges}
  return {territory,population,priority,ready,sync,end}
}
{
  const {population,priority,sync,end}=setup()
  const atEnd=sync.beginEnd(end)
  assert.deepEqual(atEnd.pending.map(p=>[p.id,p.arrivalDay]),[['main',369],['support',371]])
  assert.equal(population.productionPopulation('a'),60)
  assert.equal(sync.reservationOwner('a'),'w') // extra home, main not yet
  assert.equal(sync.reservationOwner('c'),null)
  assert.equal(sync.reservationOwner('x'),'w')
  assert.equal(sync.mayReserve('a','w'),false)
  sync.advanceTo(368)
  assert.equal(population.productionPopulation('a'),60)
  conserve(population)
  sync.advanceTo(369)
  assert.equal(population.productionPopulation('a'),96)
  assert.equal(sync.reservationOwner('a'),null)
  assert.equal(sync.reservationOwner('x'),'w')
  assert.equal(priority.snapshot().wars[0].active,true)
  conserve(population)
  const done=sync.advanceTo(371)
  assert.equal(done.campaigns[0].status,'ready-for-postwar')
  assert.equal(population.productionPopulation('x'),100)
  assert.deepEqual(done.locks,[])
  assert.equal(priority.snapshot().wars[0].active,false)
  conserve(population)
  scenarios.push({name:'staged-return-and-release',arrivalDays:[367,369,371],civilianA:96,civilianX:100,locks:done.locks})
}
{
  const {population,territory,ready,sync,end}=setup()
  sync.beginEnd(end)
  // New-year priority actually consumes the effective carryover lock guard.
  const current=new WarTerritoryLedger(ready.ownership)
  const p=new WarPriorityLedger({territory:current,population,adjacency,capacities:ids.map(tile=>({tile,available:10}))})
  const start={warId:'new',actor:'A',target:'C',allocations:[{tile:'a',side:'actor',population:5}]}
  const before=p.snapshot()
  assert.throws(()=>sync.recordNewStart(p,start),RangeError)
  assert.deepEqual(p.snapshot(),before)
  sync.advanceTo(369)
  sync.recordNewStart(p,start)
  assert.equal(p.snapshot().capacities.find(c=>c.tile==='a').warId,'new')
  assert.equal(sync.reservationOwner('x'),'w')
  conserve(population)
  scenarios.push({name:'new-year-priority-handoff',newReservation:'new',remainingCarryover:'w'})
}
{
  const {population,ready,sync,end}=setup()
  const input={ownership:ready.ownership,occupied:ready.occupied,actor:'A',enemyRoot:'B',target:'C',
    defeated:true,negotiating:true,lossesPosted:true,current:{polity:'B',expected:20,distance:10},
    alternative:{polity:'A',expected:10,distance:1}}
  // Independent confirmed ceasefire (not the root acceptance branch).
  sync.beginEnd({...end,decision:{ended:true,reason:'confirmed-ceasefire'}})
  assert.throws(()=>sync.realign('w',input),RangeError)
  sync.advanceTo(371)
  const result=sync.realign('w',input)
  assert.equal(result.status,'realigned')
  assert.deepEqual(result.ownership.tiles,ready.ownership.tiles)
  assert.equal(new WarTerritoryLedger(result.ownership).directOverlord('C'),'A')
  conserve(population)
  scenarios.push({name:'after-return-only-realignment',status:result.status,civilianC:population.productionPopulation('c')})
}
{
  const {population,sync,end}=setup()
  const before=sync.snapshot()
  assert.throws(()=>sync.beginEnd({...end,decision:{ended:false}}),RangeError)
  assert.throws(()=>sync.beginEnd({...end,routes:end.routes.slice(0,3)}),RangeError)
  assert.throws(()=>sync.beginEnd({...end,routes:end.routes.map(r=>r.id==='main'?{...r,travelled:['a','c','b']}:r)}),RangeError)
  assert.throws(()=>sync.beginEnd({...end,routes:end.routes.map(r=>r.id==='main'?{...r,speedKmPerDay:0}:r)}),RangeError)
  assert.deepEqual(sync.snapshot(),before)
  sync.beginEnd(end)
  const after=sync.snapshot()
  assert.throws(()=>sync.beginEnd(end),RangeError)
  assert.throws(()=>sync.advanceTo(366),RangeError)
  assert.deepEqual(sync.snapshot(),after)
  sync.advanceTo(371);const done=sync.snapshot();sync.advanceTo(371)
  assert.deepEqual(sync.snapshot(),done)
  assert.throws(()=>population.returnHome('main'),RangeError)
  conserve(population)
  scenarios.push({name:'malformed-and-duplicate-events',unchanged:true})
}
console.log(JSON.stringify({stage:'WAR-07h-R2',policy:'V1',scenarios,maxPopulationResidual},null,2))
