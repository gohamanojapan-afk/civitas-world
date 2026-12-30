import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarReservationLedger} from '../codex/src/independent-war-reservation.mjs'
import {WarReservationYear} from '../codex/src/independent-war-reservation-year.mjs'
import {WarEventClock} from '../codex/src/independent-war-event-clock.mjs'
const adjacency=[['a','b'],['x','a'],['a','z'],['b','c'],['x','z']]
const edges=[{i:'a',j:'b',distanceKm:40},{i:'a',j:'x',distanceKm:80}]
const start={warId:'w',actor:'A',target:'B',allocations:[{tile:'a',side:'actor',population:40},{tile:'x',side:'actor',population:20},{tile:'c',side:'target',population:12}],groups:[{id:'main',origin:'a',population:40,sm:.5},{id:'support',origin:'x',population:20,sm:.75},{id:'guard',origin:'c',population:12,sm:.25}]}
const newWar={warId:'new',actor:'A',target:'Z',allocations:[{tile:'a',side:'actor',population:5}],groups:[{id:'new-group',origin:'a',population:5,sm:.5}]}
const extra={warId:'w',id:'extra',origin:'a',population:8,sm:.25}
const setup=()=>{
  const p=new WarPopulationLedger(['a','b','c','x','z'].map(id=>({id,population:100})))
  const t=new WarTerritoryLedger({polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'},{id:'X',overlord:'A'},{id:'Z',overlord:null}],tiles:['a','b','c','x','z'].map(id=>({id,owner:id.toUpperCase()}))})
  const r=new WarReservationLedger({population:p})
  const a=new WarReservationYear({population:p,reservations:r,territory:t,adjacency})
  const source=new Map(); const shared=new WarEventClock({population:p,reservations:r,annual:a,day:0,resolveEnd:id=>source.get(id),resolvePause:id=>source.get(id)})
  return {p,r,a,t,shared,source,identity:new Map()}
}
const startOld=f=>{f.shared.recordStart(start);f.p.recordRemaining('main',36);f.p.recordRemaining('guard',8)}
const endInput=(day,withExtra=false)=>({warId:'w',eventId:'end',day,decision:{ended:true},
  positions:[{id:'main',atCenter:true,tile:'b'},{id:'support',atCenter:true,tile:'a'},{id:'guard',atCenter:true,tile:'c'},...(withExtra?[{id:'extra',atCenter:true,tile:'a'}]:[])],
  routes:[{id:'main',travelled:['a','b'],speedKmPerDay:20},{id:'support',travelled:['x','a'],speedKmPerDay:20},{id:'guard',travelled:['c'],speedKmPerDay:20},...(withExtra?[{id:'extra',travelled:['a'],speedKmPerDay:20}]:[])],edges})
const bad=(f,fn,pattern)=>{const before=f.shared.snapshot();assert.throws(fn,pattern);assert.deepEqual(f.shared.snapshot(),before)}
let maxPopulationResidual=0,maxReservationResidual=0,maxBindingResidual=0
function verify(f,locks){
  const s=f.shared.snapshot()
  assert.deepEqual(s.population,f.p.snapshot())
  for(const s0 of s.population.settlements){
    maxPopulationResidual=Math.max(maxPopulationResidual,Math.abs(s0.residual))
    assert.equal(s0.residual,0);assert.ok([s0.civilian,s0.military,s0.dead].every(n=>Number.isFinite(n)&&n>=0))
  }
  for(const g of s.population.groups){
    const identity=[g.origin,g.sm,g.initial,g.departureYear]
    if(f.identity.has(g.id))assert.deepEqual(identity,f.identity.get(g.id));else f.identity.set(g.id,identity)
    assert.ok([g.remaining,g.dead].every(n=>Number.isFinite(n)&&n>=0))
  }
  const got=s.locks.map(l=>l.origin+':'+l.warId).sort(),expected=[...locks].sort()
  maxReservationResidual=Math.max(maxReservationResidual,got.filter(v=>!expected.includes(v)).length+expected.filter(v=>!got.includes(v)).length)
  assert.deepEqual(got,expected)
  const bindings=s.bindings.map(b=>b.groupId).sort(),groups=s.population.groups.map(g=>g.id).sort()
  const roster=s.campaigns.flatMap(c=>c.groupIds).sort()
  maxBindingResidual=Math.max(maxBindingResidual,bindings.filter(v=>!groups.includes(v)).length+groups.filter(v=>!bindings.includes(v)).length,Math.abs(roster.length-groups.length))
  assert.deepEqual(bindings,groups);assert.deepEqual(roster,groups)
  for(const c of s.campaigns)for(const gid of c.groupIds)assert.equal(s.bindings.find(b=>b.groupId===gid).warId,c.warId)
  return s
}

const scenarios=[]
const pause=(f,day,positions=[
  {id:'main',motion:'stationary',tile:'b'},
  {id:'support',motion:'outbound',tile:'x',nextTile:'a',remainingDays:2},
  {id:'guard',motion:'stationary',tile:'c'}
])=>({eventId:'battle',warId:'w',day,sourceId:'fixture',territory:f.t.snapshot(),adjacency,positions,
  battle:{id:'battle',day,outcome:'attacker-won',tile:'b',defender:'B',acquirer:'A'}})
const apply=(f,e)=>{f.source.set(e.eventId,e);return f.shared.applyPause({eventId:e.eventId,warId:e.warId,day:e.day})}
{
  const f=setup();startOld(f);f.shared.advanceTo(50)
  apply(f,pause(f,50));bad(f,()=>f.shared.finishPause('w'),/not ready/)
  f.p.recordRemaining('main',30)
  const held=f.shared.advanceTo(53).pauses[0]
  assert.equal(held.positions.find(p=>p.id==='support').held,true)
  assert.deepEqual(held.population,f.p.snapshot())
  bad(f,()=>f.shared.advanceTo(55),/evaluate pause/)
  f.shared.advanceTo(54);const ready=f.shared.finishPause('w')
  assert.equal(ready.phase,'evaluation-ready');assert.equal(ready.ownership.tiles.find(t=>t.id==='b').owner,'A')
  assert.equal(f.t.owner('b'),'B')
  assert.equal(f.shared.snapshot().pauses,undefined);verify(f,['a:w','c:w','x:w'])
  scenarios.push({name:'live-roster-and-pause-completion',passed:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(363);apply(f,pause(f,363))
  f.shared.rollover(365);f.shared.addGroup(extra)
  const ready=f.shared.advanceTo(367).pauses[0]
  assert.equal(ready.positions.find(p=>p.id==='extra').tile,'a')
  assert.equal(ready.positions.find(p=>p.id==='extra').held,false)
  assert.deepEqual(ready.population,f.p.snapshot());verify(f,['a:w','c:w','x:w'])
  f.shared.finishPause('w')
  scenarios.push({name:'year-boundary-shared-addition',passed:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(361);apply(f,pause(f,361))
  f.shared.rollover(365);f.shared.addGroup(extra)
  assert.equal(f.shared.finishPause('w').positions.length,4)
  verify(f,['a:w','c:w','x:w'])
  scenarios.push({name:'exact-boundary-pause-end',passed:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(50)
  const e=pause(f,50)
  bad(f,()=>apply(f,{...e,positions:e.positions.slice(1)}),/incomplete pause roster/)
  f.source.set('battle',{...e,warId:'alien'});bad(f,()=>f.shared.applyPause({eventId:'battle',warId:'w',day:50}),/provenance/)
  apply(f,e);bad(f,()=>apply(f,e),/duplicate event/)
  f.shared.advanceTo(54);f.shared.finishPause('w');verify(f,['a:w','c:w','x:w'])
  scenarios.push({name:'invalid-and-replayed-pause',passed:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(363)
  // Another campaign starts at the next boundary from an unreserved origin.
  apply(f,pause(f,363));f.shared.rollover(365)
  while(f.shared.snapshot().currentActor!=='Z')f.shared.finishActor(f.shared.snapshot().currentActor)
  f.shared.recordStart({...newWar,actor:'Z',target:'A',allocations:[{tile:'z',side:'actor',population:5}],groups:[{id:'new-group',origin:'z',population:5,sm:.5}]})
  const before=f.shared.snapshot().population.groups.find(g=>g.id==='new-group')
  const ready=f.shared.advanceTo(367).pauses[0]
  assert.ok(!ready.positions.some(p=>p.id==='new-group'))
  f.shared.finishPause('w')
  assert.deepEqual(f.shared.snapshot().population.groups.find(g=>g.id==='new-group'),before)
  verify(f,['a:w','c:w','x:w','z:new'])
  scenarios.push({name:'other-campaign-isolation',passed:true})
}
console.log(JSON.stringify({stage:'WAR-07h-U2',policy:'V1',scenarios,maxPopulationResidual,maxReservationResidual,maxBindingResidual},null,2))
