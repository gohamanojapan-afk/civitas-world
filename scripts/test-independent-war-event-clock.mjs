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
  const source=new Map(); const shared=new WarEventClock({population:p,reservations:r,annual:a,day:0,resolveEnd:id=>source.get(id)})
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
const confirm=(f,e)=>{f.source.set(e.eventId,{...e,sourceId:'confirmed-fixture'});return {eventId:e.eventId,warId:e.warId,day:e.day}}
const nextEnd=day=>({warId:'new',eventId:'end-new',day,decision:{ended:true},positions:[{id:'new-group',atCenter:true,tile:'b'}],routes:[{id:'new-group',travelled:['a','b'],speedKmPerDay:20}],edges})
{
  const f=setup();startOld(f);f.shared.advanceTo(54)
  const req=confirm(f,endInput(54));f.shared.applyEnd(req);verify(f,['a:w','x:w'])
  bad(f,()=>f.shared.applyEnd(req),/duplicate event/)
  f.shared.advanceTo(56);f.shared.recordStart(newWar)
  const before=verify(f,['a:new','x:w']); const after=f.shared.advanceTo(58);verify(f,['a:new'])
  assert.deepEqual(after.population.groups.find(g=>g.id==='new-group'),before.population.groups.find(g=>g.id==='new-group'))
  assert.equal(after.campaigns.find(c=>c.warId==='w').status,'ready-for-postwar')
  assert.deepEqual(f.shared.snapshot().receipts,[{eventId:'end',warId:'w',day:54,sourceId:'confirmed-fixture'}])
  scenarios.push({name:'confirmed-event-once',oldCompleted:true,newUnchanged:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(54)
  const req={eventId:'end',warId:'w',day:54}
  bad(f,()=>f.shared.applyEnd(req),/provenance/)
  f.source.set('end',{...endInput(54),warId:'new',sourceId:'source'})
  bad(f,()=>f.shared.applyEnd(req),/provenance/)
  f.source.set('end',{...endInput(54),eventId:'other',sourceId:'source'})
  bad(f,()=>f.shared.applyEnd(req),/provenance/)
  f.source.set('end',{...endInput(54),sourceId:' '})
  bad(f,()=>f.shared.applyEnd(req),/provenance/)
  f.source.set('end',{...endInput(53),sourceId:'source'})
  bad(f,()=>f.shared.applyEnd(req),/provenance/)
  f.source.set('end',{...endInput(54),sourceId:'source',decision:{ended:false}})
  bad(f,()=>f.shared.applyEnd(req),/unconfirmed/)
  const malformed=endInput(54);malformed.routes[1].travelled=['x','z']
  bad(f,()=>f.shared.applyEnd(confirm(f,malformed)),/invalid travelled route/)
  f.shared.applyEnd(confirm(f,endInput(54)));verify(f,['a:w','x:w'])
  scenarios.push({name:'provenance-and-invalid-payload',recovered:true,rejectedWithoutMutation:7})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(363);f.shared.applyEnd(confirm(f,endInput(363)))
  f.shared.advanceTo(364);bad(f,()=>f.shared.advanceTo(365),/clock or year/)
  f.shared.rollover(365);verify(f,['x:w']);f.shared.recordStart(newWar)
  bad(f,()=>f.shared.applyEnd(confirm(f,nextEnd(364))),/time mismatch/)
  f.shared.applyEnd(confirm(f,nextEnd(365)));verify(f,['a:new','x:w'])
  const out=f.shared.advanceTo(367);verify(f,[])
  assert.equal(out.year,1);assert.equal(out.receipts.length,2)
  assert.ok(out.campaigns.every(c=>c.status==='ready-for-postwar'))
  bad(f,()=>f.shared.advanceTo(366),/invalid clock/)
  scenarios.push({name:'shared-clock-year-boundary',year:out.year,receipts:2})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(362);f.shared.applyEnd(confirm(f,endInput(362)))
  bad(f,()=>f.shared.rollover(365),/process pre-boundary arrivals first/)
  f.shared.advanceTo(364);f.shared.rollover(365);f.shared.recordStart(newWar)
  const forged={...nextEnd(365),eventId:'end'}
  bad(f,()=>f.shared.applyEnd(confirm(f,forged)),/duplicate event/)
  f.shared.advanceTo(366);verify(f,['a:new'])
  assert.equal(f.shared.snapshot().receipts.length,1)
  scenarios.push({name:'boundary-and-cross-campaign-replay',recovered:true})
}
console.log(JSON.stringify({stage:'WAR-07h-U1',policy:'V1',scenarios,maxPopulationResidual,maxReservationResidual,maxBindingResidual},null,2))
