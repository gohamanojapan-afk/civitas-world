import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {WarPauseSync} from '../codex/src/independent-war-pause-sync.mjs'
import {evaluateContinuation} from '../codex/src/independent-war-continuation.mjs'

let maxPopulationResidual=0
const scenarios=[]
const ids=['a','b','c','x']
const adjacency=[['a','b'],['b','c'],['a','x']]
const distance=(a,b)=>a===b?0:1
function setup(day){
  const territory=new WarTerritoryLedger({polities:[{id:'A',overlord:null},{id:'B',overlord:null}],
    tiles:ids.map(id=>({id,owner:['a','x'].includes(id)?'A':'B'}))})
  const population=new WarPopulationLedger(ids.map(id=>({id,population:100})))
  const priority=new WarPriorityLedger({territory,population,adjacency,capacities:ids.map(tile=>({tile,available:100}))})
  priority.recordStart({warId:'w',actor:'A',target:'B',allocations:[
    {tile:'a',side:'actor',population:40},{tile:'x',side:'actor',population:20},{tile:'c',side:'target',population:12}]})
  for(const [id,origin,n,sm] of [['main','a',40,.5],['support','x',20,.75],['guard','c',12,.25]])population.mobilize({id,origin,population:n,sm})
  population.recordStrength('main',18)
  population.recordStrength('guard',2)
  population.markReturning('guard')
  const input={territory,population,priority:priority.snapshot(),warId:'w',campaigns:[{warId:'w',status:'continuing',groupIds:['main','support','guard']}],
    battle:{id:'battle',day,outcome:'attacker-won',tile:'b',defender:'B',acquirer:'A'},adjacency,
    positions:[{id:'main',motion:'stationary',tile:'b'},{id:'support',motion:'outbound',tile:'x',nextTile:'a',remainingDays:2},
      {id:'guard',motion:'returning',tile:'b',nextTile:'c',remainingDays:1}]}
  return {population,priority,territory,input,sync:new WarPauseSync(input)}
}
function conserve(p){
  for(const s of p.snapshot().settlements){
    const residual=Math.abs(s.initial+s.externalNet-s.civilian-s.military-s.dead)
    maxPopulationResidual=Math.max(maxPopulationResidual,residual)
    assert.ok(residual<1e-9&&[s.civilian,s.military,s.dead].every(v=>Number.isFinite(v)&&v>=0))
  }
}
function score(p,attackIds=['main','support']){
  return evaluateContinuation({pause:p,occupied:p.occupied,adjacency,mainId:'main',distance,
    plans:[{tile:'c',localDefense:5,attackIds,defenseIds:[]}]}).candidates[0].attack
}
const extra={warId:'w',id:'extra',origin:'a',population:8,sm:.25}
{
  const {sync,population,territory}=setup(50)
  const h=sync.snapshot(53)
  assert.equal(h.positions.find(p=>p.id==='support').held,true)
  assert.throws(()=>score(h),RangeError)
  population.recordStrength('main',17)
  const ready=sync.snapshot(54)
  assert.equal(score(ready),32)
  assert.equal(territory.owner('b'),'B')
  assert.equal(ready.ownership.tiles.find(t=>t.id==='b').owner,'A')
  conserve(population)
  scenarios.push({name:'live-population-without-rollover',score:score(ready),year:ready.population.year})
}
{
  const {sync,population}=setup(363)
  const initial=population.snapshot().groups[0]
  assert.throws(()=>sync.snapshot(366),RangeError)
  const y=sync.rollover(365)
  assert.deepEqual(y.skipTribute,['w'])
  const newGroup=sync.addGroup(extra)
  assert.equal(newGroup.sm,.25)
  assert.deepEqual(population.snapshot().groups[0],initial)
  const held=sync.snapshot(366)
  assert.equal(held.positions.find(p=>p.id==='extra').held,true)
  const ready=sync.snapshot(367)
  assert.equal(ready.population.year,1)
  assert.equal(ready.positions.find(p=>p.id==='extra').tile,'a')
  assert.equal(ready.positions.find(p=>p.id==='extra').held,false)
  assert.equal(ready.positions.find(p=>p.id==='support').tile,'a')
  assert.equal(score(ready,['main','support','extra']),35)
  assert.equal(population.productionPopulation('a'),52)
  assert.deepEqual(sync.campaigns()[0].groupIds,['main','support','guard','extra'])
  conserve(population)
  scenarios.push({name:'cross-year-new-group',year:ready.population.year,score:35,civilian:52})
}
{
  const {sync,population}=setup(361)
  assert.throws(()=>sync.snapshot(365),RangeError)
  sync.rollover(365)
  sync.addGroup(extra)
  const ready=sync.snapshot(365)
  assert.equal(ready.phase,'evaluation-ready')
  assert.equal(score(ready,['main','support','extra']),35)
  assert.throws(()=>sync.addGroup({...extra,id:'late'}),RangeError)
  conserve(population)
  scenarios.push({name:'exact-year-pause-end',year:ready.population.year,score:35})
}
{
  const {sync,population,input}=setup(363)
  const initial=population.snapshot()
  assert.throws(()=>new WarPauseSync({...input,positions:input.positions.slice(0,2)}),RangeError)
  assert.throws(()=>sync.addGroup(extra),RangeError)
  assert.throws(()=>sync.rollover(364),RangeError)
  assert.deepEqual(population.snapshot(),initial)
  sync.rollover(365)
  const rolled=population.snapshot()
  assert.throws(()=>sync.rollover(365),RangeError)
  assert.throws(()=>sync.addGroup({...extra,warId:'alien'}),RangeError)
  assert.throws(()=>sync.addGroup({...extra,origin:'missing'}),RangeError)
  assert.throws(()=>sync.addGroup({...extra,id:'main'}),RangeError)
  assert.deepEqual(population.snapshot(),rolled)
  const ready=sync.snapshot(367)
  assert.throws(()=>sync.snapshot(365),RangeError)
  conserve(population)
  scenarios.push({name:'reject-invalid-events',year:ready.population.year,unchangedAfterRejection:true})
}
console.log(JSON.stringify({stage:'WAR-07h-R1',policy:'V1',scenarios,maxPopulationResidual},null,2))
