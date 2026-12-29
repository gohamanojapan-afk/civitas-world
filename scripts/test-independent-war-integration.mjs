import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {beginWarPause} from '../codex/src/independent-war-pause.mjs'
import {evaluateContinuation,resolveContinuation} from '../codex/src/independent-war-continuation.mjs'
import {applyAcceptedAffiliation,evaluateRealignment} from '../codex/src/independent-war-affiliation.mjs'
import {WarYearBoundary} from '../codex/src/independent-war-year.mjs'

const ids=['a','b','c','d','e','x']
const adjacency=[['a','b'],['b','c'],['c','d'],['d','e'],['x','a']]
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
    polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'},{id:'D',overlord:'C'},{id:'X',overlord:'A'}],
    tiles:ids.map((id,i)=>({id,owner:['A','B','C','D','B','X'][i]}))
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
  const pause=beginWarPause({territory,population,battle:{id:'battle',day,outcome:'attacker-won',tile:'b',defender:'B',acquirer:'A'},adjacency,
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
{
  const {territory,population,priority,pause}=setup()
  const holding=pause.snapshot(53),ready=pause.snapshot(54)
  assert.equal(holding.phase,'ceasefire')
  assert.equal(holding.positions.find(p=>p.id==='support').held,true)
  assert.throws(()=>evaluate(holding,['b'],[plan('c')]),RangeError)
  assert.equal(territory.owner('b'),'B')
  assert.equal(new WarTerritoryLedger(ready.ownership).owner('b'),'A')
  assert.equal(ready.positions.find(p=>p.id==='support').tile,'a')
  const ev=evaluate(ready,ready.occupied,[plan('c')])
  assert.deepEqual(ev.demands,['c'])
  assert.equal(ev.candidates[0].attack,33)
  assert.equal(response(ev,false).candidate,'c')
  assert.equal(response(evaluate(ready,ready.occupied,[plan('c',40)]),false).status,'ceasefire-option')
  conserve(population,priority)
  scenarios.push({name:'occupation-pause-continuation',demand:ev.demands,proposal:response(ev,false),gap:ev.candidates[0].gap})
}
{
  const {population,priority,pause}=setup()
  const ready=pause.snapshot(54)
  const ev=evaluate(ready,ready.occupied,[plan('c')])
  const first=applyAcceptedAffiliation({ownership:ready.ownership,occupied:ready.occupied,actor:'A',enemyRoot:'B',target:'C',acceptedTile:'c',resolution:response(ev,true)})
  assert.deepEqual(first.occupied,['b','c','d'])
  assert.equal(first.ended,false)
  const newT=new WarTerritoryLedger(first.ownership)
  assert.equal(newT.tributeRecipient('D'),'C')
  assert.equal(newT.tributeRecipient('C'),'A')
  assert.deepEqual(first.ownership.tiles,ready.ownership.tiles)
  // Test-side explicit rebind of accepted ownership/region; no production scheduler.
  const rebound={...ready,ownership:first.ownership,occupied:first.occupied}
  const next=evaluate(rebound,first.occupied,[plan('e')])
  const last=applyAcceptedAffiliation({ownership:first.ownership,occupied:first.occupied,actor:'A',enemyRoot:'B',target:'B',acceptedTile:'e',resolution:response(next,true)})
  assert.equal(last.ended,true)
  assert.deepEqual(last.occupied,['b','c','d','e'])
  assert.deepEqual(last.ownership.tiles,ready.ownership.tiles)
  assert.equal(new WarTerritoryLedger(last.ownership).root('D'),'A')
  // Termination flag is not a return event; caller still has to return all groups.
  assert.equal(population.snapshot().groups.filter(g=>g.state!=='returned').length,3)
  conserve(population,priority)
  scenarios.push({name:'affiliation-chain',first:first.added,last:last.added,ended:last.ended,automaticReturn:false})
}
{
  const {population,priority,pause}=setup(363)
  const before=pause.snapshot(365)
  const boundary=new WarYearBoundary({population,priority:priority.snapshot(),campaigns:[{warId:'w',status:'continuing',groupIds:['main','support','guard'],state:before}],endingYear:0,dayInYear:365})
  assert.deepEqual(boundary.snapshot().skipTribute,['w'])
  assert.equal(boundary.mayReserve('a','other'),false)
  assert.deepEqual(boundary.snapshot().campaigns[0].state,before)
  const extra=boundary.addGroup({warId:'w',id:'extra',origin:'a',population:5,sm:.25})
  assert.equal(extra.departureYear,1)
  assert.equal(population.productionPopulation('a'),55)
  const ready=pause.snapshot(367)
  assert.equal(ready.phase,'evaluation-ready')
  assert.equal(ready.population.year,0)
  assert.equal(population.year,1)
  assert.throws(()=>evaluate(ready,ready.occupied,[plan('c',5,['main','support','extra'])]),RangeError)
  // Reproduce missing live snapshot/position handoff, not a fixed integration.
  const oldScore=evaluate(ready,ready.occupied,[plan('c')]).candidates[0].attack
  for(const g of population.snapshot().groups)population.returnHome(g.id)
  assert.equal(boundary.mayReserve('a','other'),false)
  assert.equal(population.productionPopulation('a'),96)
  conserve(population,priority)
  scenarios.push({name:'year-crossing',pauseEnd:ready.endDay,liveYear:population.year,pauseYear:ready.population.year,oldScore,newGroupRejectedByOldPause:true,lockPersistsAfterAllReturn:true})
}
{
  const {population,priority,pause}=setup()
  const ready=pause.snapshot(54)
  const input=()=>({ownership:ready.ownership,occupied:ready.occupied,actor:'A',enemyRoot:'B',target:'C',
    population:population.snapshot(),campaignGroupIds:['main','support','guard'],defeated:true,negotiating:true,lossesPosted:true,
    current:{polity:'B',expected:20,distance:10},alternative:{polity:'A',expected:10,distance:1}})
  assert.equal(evaluateRealignment(input()).status,'awaiting-return')
  for(const g of population.snapshot().groups){population.markReturning(g.id);population.returnHome(g.id)}
  const r=evaluateRealignment(input())
  assert.equal(r.status,'realigned')
  assert.equal(new WarTerritoryLedger(r.ownership).directOverlord('D'),'C')
  assert.deepEqual(r.ownership.tiles,ready.ownership.tiles)
  assert.deepEqual(r.occupied,ready.occupied)
  assert.equal(population.productionPopulation('c'),96)
  assert.throws(()=>population.returnHome('guard'),RangeError)
  priority.release('w')
  assert.deepEqual(priority.blockedBy('X'),['A'])
  assert.ok(priority.snapshot().capacities.every(c=>c.reserved===0))
  conserve(population,priority)
  scenarios.push({name:'postwar-return-realignment',status:r.status,civilianC:population.productionPopulation('c'),scores:r.scores})
}
console.log(JSON.stringify({stage:'WAR-07h',policy:'V2',scenarios,maxPopulationResidual,maxCapacityResidual,
  integrationGate:'blocked-pending-interface-contracts',gaps:['pause-live-population-position-handoff','year-lock-release-and-next-priority-handoff','external-affiliation-event-order-and-return-scheduler']},null,2))
