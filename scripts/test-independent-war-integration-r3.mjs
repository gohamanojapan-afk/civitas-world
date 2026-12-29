import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {WarPauseSync} from '../codex/src/independent-war-pause-sync.mjs'
import {WarReturnSync} from '../codex/src/independent-war-return-sync.mjs'
import {evaluateContinuation,resolveContinuation} from '../codex/src/independent-war-continuation.mjs'
import {applyAcceptedAffiliation,evaluateRealignment} from '../codex/src/independent-war-affiliation.mjs'
import {WarYearBoundary} from '../codex/src/independent-war-year.mjs'

const ids=['a','b','c','d','e','x','z']
const adjacency=[['a','b'],['b','c'],['c','d'],['d','e'],['x','a'],['a','z']]
const distance=(a,b)=>a===b?0:1
let maxPopulationResidual=0,maxCapacityResidual=0
const scenarios=[]
function conserve(population,priority){
  for(const s of population.snapshot().settlements){
    const residual=Math.abs(s.initial+s.externalNet-s.civilian-s.military-s.dead)
    maxPopulationResidual=Math.max(maxPopulationResidual,residual)
    assert.ok(residual<1e-9)
    assert.ok([s.civilian,s.military,s.dead].every(n=>Number.isFinite(n)&&n>=0))
  }
  for(const c of priority.snapshot().capacities){
    const residual=Math.abs(c.capacity-c.reserved-c.free)
    maxCapacityResidual=Math.max(maxCapacityResidual,residual)
    assert.ok(residual<1e-9&&c.free>=0&&c.reserved>=0)
  }
}
function setup(day=50){
  const territory=new WarTerritoryLedger({
    polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'},{id:'D',overlord:'C'},{id:'X',overlord:'A'},{id:'Z',overlord:null}],
    tiles:ids.map((id,i)=>({id,owner:['A','B','C','D','B','X','Z'][i]}))
  })
  const population=new WarPopulationLedger(ids.map(id=>({id,population:100})))
  const priority=new WarPriorityLedger({territory,population,adjacency,capacities:ids.map(tile=>({tile,available:100}))})
  assert.equal(priority.currentActor,'A')
  priority.recordStart({warId:'w',actor:'A',target:'B',allocations:[
    {tile:'a',side:'actor',population:40},{tile:'x',side:'actor',population:20},
    {tile:'c',side:'target',population:12}]})
  const reserved=priority.snapshot().capacities.filter(c=>c.warId==='w')
  for(const c of reserved)population.mobilize({id:{a:'main',x:'support',c:'guard'}[c.tile],origin:c.tile,population:c.reserved,sm:{a:.5,x:.75,c:.25}[c.tile]})
  assert.deepEqual(priority.blockedBy('X'),['A'])
  population.recordStrength('main',18)
  population.recordStrength('guard',2)
  population.markReturning('guard')
  const pause=new WarPauseSync({territory,population,priority:priority.snapshot(),warId:'w',campaigns:[{warId:'w',status:'continuing',groupIds:['main','support','guard']}],battle:{id:'battle',day,outcome:'attacker-won',tile:'b',defender:'B',acquirer:'A'},adjacency,
    positions:[{id:'main',motion:'stationary',tile:'b'},{id:'support',motion:'outbound',tile:'x',nextTile:'a',remainingDays:2},
      {id:'guard',motion:'returning',tile:'b',nextTile:'c',remainingDays:1}]})
  conserve(population,priority)
  return {territory,population,priority,pause}
}
function plan(tile,localDefense=5,attackIds=['main','support']){
  return {tile,localDefense,attackIds,defenseIds:[]}
}
function evaluate(pause,occupied,plans){
  return evaluateContinuation({pause,occupied,plans,adjacency,mainId:'main',distance})
}
function response(ev,accepted){
  return resolveContinuation(ev,ev.demands.map(tile=>({tile,accepted})))
}
const edges=[{i:'a',j:'b',distanceKm:40},{i:'b',j:'c',distanceKm:20},{i:'a',j:'x',distanceKm:80}]
const routes=[{id:'main',travelled:['a','b'],speedKmPerDay:20},{id:'support',travelled:['x','a'],speedKmPerDay:20},{id:'guard',travelled:['c'],speedKmPerDay:20}]
function startReturn({population,priority,pause},ready,decision,extra=false){
  const locks=extra?pause.yearState().locks:priority.snapshot().capacities.filter(c=>c.warId).map(c=>({origin:c.tile,warId:c.warId}))
  const sync=new WarReturnSync({population,campaigns:pause.campaigns(),locks,day:ready.day,legacyPriority:priority})
  sync.beginEnd({warId:'w',eventId:'end',day:ready.day,decision,positions:ready.positions,edges,
    routes:extra?[...routes,{id:'extra',travelled:['a'],speedKmPerDay:20}]:routes})
  conserve(population,priority)
  return sync
}
const newWar={warId:'new',actor:'A',target:'Z',allocations:[{tile:'a',side:'actor',population:5}]}
const ceased={ended:true,reason:'externally-confirmed-ceasefire'}
{
  const fixture=setup(363),{population,priority,pause}=fixture
  const holding=pause.snapshot(364)
  assert.equal(holding.positions.find(p=>p.id==='guard').held,true)
  assert.throws(()=>pause.snapshot(365),RangeError)
  assert.deepEqual(pause.rollover(365).skipTribute,['w'])
  pause.addGroup({warId:'w',id:'extra',origin:'a',population:8,sm:.25})
  const ready=pause.snapshot(367)
  assert.equal(ready.population.year,1)
  assert.deepEqual(ready.population.groups.map(g=>[g.id,g.sm]).sort(),[['extra',.25],['guard',.25],['main',.5],['support',.75]])
  assert.equal(ready.positions.find(p=>p.id==='extra').tile,'a')
  assert.equal(new WarTerritoryLedger(ready.ownership).owner('b'),'A')
  const attack=['main','support','extra']
  const ev=evaluate(ready,ready.occupied,[plan('c',5,attack)])
  assert.equal(ev.candidates[0].attack,35)
  assert.equal(response(ev,false).candidate,'c')
  const first=applyAcceptedAffiliation({ownership:ready.ownership,occupied:ready.occupied,actor:'A',enemyRoot:'B',target:'C',acceptedTile:'c',resolution:response(ev,true)})
  assert.deepEqual(first.occupied,['b','c','d'])
  assert.equal(first.ended,false)
  // Explicit test-side rebind: caller still owns authoritative event/territory propagation.
  const next=evaluate({...ready,ownership:first.ownership,occupied:first.occupied},first.occupied,[plan('e',5,attack)])
  const last=applyAcceptedAffiliation({ownership:first.ownership,occupied:first.occupied,actor:'A',enemyRoot:'B',target:'B',acceptedTile:'e',resolution:response(next,true)})
  assert.equal(last.ended,true)
  assert.deepEqual(last.occupied,['b','c','d','e'])
  assert.deepEqual(last.ownership.tiles,ready.ownership.tiles)
  const territory=new WarTerritoryLedger(last.ownership)
  assert.equal(territory.tributeRecipient('D'),'C')
  assert.equal(territory.tributeRecipient('C'),'A')
  assert.equal(territory.tributeRecipient('B'),'A')
  const sync=startReturn(fixture,ready,last,true)
  assert.equal(population.productionPopulation('a'),60)
  assert.equal(sync.reservationOwner('c'),null)
  const p=new WarPriorityLedger({territory,population,adjacency,capacities:ids.map(tile=>({tile,available:10}))})
  const before=p.snapshot()
  assert.throws(()=>sync.recordNewStart(p,newWar),RangeError)
  assert.deepEqual(p.snapshot(),before)
  sync.advanceTo(369)
  assert.equal(population.productionPopulation('a'),96)
  assert.equal(sync.reservationOwner('x'),'w')
  sync.recordNewStart(p,newWar)
  assert.equal(p.snapshot().capacities.find(c=>c.tile==='a').warId,'new')
  conserve(population,p)
  const done=sync.advanceTo(371)
  assert.deepEqual(done.locks,[])
  assert.equal(done.campaigns[0].status,'ready-for-postwar')
  assert.equal(population.productionPopulation('x'),100)
  assert.equal(population.productionPopulation('c'),96)
  assert.equal(priority.snapshot().wars[0].active,false)
  assert.equal(p.snapshot().capacities.find(c=>c.tile==='a').warId,'new')
  conserve(population,priority);conserve(population,p)
  scenarios.push({name:'year-crossing-affiliation-chain-return-and-new-priority',attack:35,occupied:last.occupied,arrivalDays:[367,369,371],civilianA:96,civilianC:96,civilianX:100,newReservationSurvives:true})
}
{
  const fixture=setup(),{population,priority,pause}=fixture
  const ready=pause.snapshot(54)
  assert.equal(response(evaluate(ready,ready.occupied,[plan('c',40)]),false).status,'ceasefire-option')
  const sync=startReturn(fixture,ready,ceased)
  const input={ownership:ready.ownership,occupied:ready.occupied,actor:'A',enemyRoot:'B',target:'C',
    defeated:true,negotiating:true,lossesPosted:true,current:{polity:'B',expected:20,distance:10},
    alternative:{polity:'A',expected:10,distance:1}}
  assert.throws(()=>sync.realign('w',input),RangeError)
  sync.advanceTo(56);conserve(population,priority)
  assert.throws(()=>sync.realign('w',input),RangeError)
  sync.advanceTo(58)
  const result=sync.realign('w',input)
  assert.equal(result.status,'realigned')
  assert.deepEqual(result.ownership.tiles,ready.ownership.tiles)
  assert.equal(new WarTerritoryLedger(result.ownership).directOverlord('D'),'C')
  assert.equal(new WarTerritoryLedger(result.ownership).directOverlord('C'),'A')
  assert.equal(population.productionPopulation('c'),96)
  assert.deepEqual(priority.blockedBy('X'),['A'])
  assert.throws(()=>population.returnHome('guard'),RangeError)
  conserve(population,priority)
  scenarios.push({name:'ceasefire-real-return-before-realignment',status:result.status,civilianC:96,lowerRelationPreserved:true})
}
{
  const fixture=setup(),{population,priority,pause}=fixture
  const sync=startReturn(fixture,pause.snapshot(54),ceased)
  sync.advanceTo(56)
  assert.equal(sync.reservationOwner('a'),null)
  assert.equal(priority.snapshot().capacities.find(c=>c.tile==='a').warId,'w')
  const before=priority.snapshot()
  assert.throws(()=>sync.recordNewStart(priority,newWar),/duplicate reservation/)
  assert.deepEqual(priority.snapshot(),before)
  sync.advanceTo(58)
  sync.recordNewStart(priority,newWar)
  assert.equal(priority.snapshot().capacities.find(c=>c.tile==='a').warId,'new')
  conserve(population,priority)
  scenarios.push({name:'same-year-legacy-reservation-gap',effectiveReleasedAt:56,legacyStartBlockedUntil:58,reproduced:true})
}
{
  const fixture=setup(359),{population,priority,pause}=fixture
  const sync=startReturn(fixture,pause.snapshot(363),ceased)
  sync.advanceTo(364)
  assert.equal(sync.reservationOwner('c'),null)
  const before=sync.snapshot()
  assert.throws(()=>sync.advanceTo(365),RangeError)
  assert.deepEqual(sync.snapshot(),before)
  const active=new Set(population.snapshot().groups.filter(g=>g.state!=='returned').map(g=>g.id))
  const boundary=new WarYearBoundary({population,priority:priority.snapshot(),campaigns:sync.snapshot().campaigns.map(c=>({...c,groupIds:c.groupIds.filter(id=>active.has(id))})),endingYear:0,dayInYear:365})
  assert.deepEqual(boundary.snapshot().skipTribute,[])
  // Old annual snapshot still contains the reservation for guard, already home.
  assert.equal(boundary.reservationOwner('c'),'w')
  assert.equal(sync.reservationOwner('c'),null)
  sync.advanceTo(365)
  assert.equal(population.productionPopulation('a'),96)
  assert.equal(sync.reservationOwner('a'),null)
  assert.equal(sync.reservationOwner('x'),'w')
  conserve(population,priority)
  sync.advanceTo(367)
  assert.deepEqual(sync.snapshot().locks,[])
  assert.equal(boundary.reservationOwner('x'),'w')
  assert.equal(population.productionPopulation('x'),100)
  conserve(population,priority)
  scenarios.push({name:'return-crosses-year-boundary',arrivalDays:[363,365,367],boundaryBeforeArrival:true,staleAnnualLocksReproduced:true})
}
console.log(JSON.stringify({stage:'WAR-07h-R3',policy:'V2',scenarios,maxPopulationResidual,maxCapacityResidual,
  integrationGate:'conditional-independent-pass-full-gate-blocked',
  gaps:['same-year-legacy-reservation-release','next-boundary-stale-carryover-locks','external-event-provenance-and-rebinding']},null,2))
