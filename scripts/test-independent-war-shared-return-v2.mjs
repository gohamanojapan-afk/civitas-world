import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarReservationLedger} from '../codex/src/independent-war-reservation.mjs'
import {WarReservationYear} from '../codex/src/independent-war-reservation-year.mjs'
import {WarSharedReturn} from '../codex/src/independent-war-shared-return.mjs'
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
  const shared=new WarSharedReturn({population:p,reservations:r,annual:a,day:0})
  return {p,r,a,t,shared,identity:new Map()}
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
const status=(s,w)=>s.campaigns.find(c=>c.warId===w).status
const nextEnd=(day)=>({warId:'new',eventId:'end-new',day,decision:{ended:true},positions:[{id:'new-group',atCenter:true,tile:'b'}],routes:[{id:'new-group',travelled:['a','b'],speedKmPerDay:20}],edges})
// S3-L01 reproduction: old roster would reject the final old return.
{
  const f=setup();startOld(f);f.shared.advanceTo(54);f.shared.beginEnd(endInput(54))
  f.shared.advanceTo(56);verify(f,['x:w'])
  f.shared.recordStart(newWar);const before=verify(f,['a:new','x:w'])
  assert.equal(f.p.productionPopulation('a'),91)
  const after=f.shared.advanceTo(58);verify(f,['a:new'])
  assert.deepEqual(after.population.groups.find(g=>g.id==='new-group'),before.population.groups.find(g=>g.id==='new-group'))
  assert.equal(status(after,'w'),'ready-for-postwar');assert.equal(status(after,'new'),'continuing')
  assert.equal(f.p.productionPopulation('x'),100)
  scenarios.push({name:'S3-L01-same-year',oldReturnDay:58,newUnchanged:true,civilianA:91,civilianX:100})
}
// Cross-year start with an old group still returning, then two campaigns complete on the same day.
{
  const f=setup();startOld(f);f.shared.advanceTo(363);f.shared.beginEnd(endInput(363))
  f.shared.advanceTo(364);bad(f,()=>f.shared.recordStart(newWar),/invalid or reserved group/)
  f.shared.rollover(365);verify(f,['x:w']);assert.equal(f.p.year,1)
  f.shared.recordStart(newWar);f.shared.beginEnd(nextEnd(365));const before=verify(f,['a:new','x:w'])
  assert.deepEqual(before.pending.map(p=>[p.id,p.arrivalDay]),[['new-group',367],['support',367]])
  const after=f.shared.advanceTo(367);verify(f,[])
  assert.equal(status(after,'w'),'ready-for-postwar');assert.equal(status(after,'new'),'ready-for-postwar')
  assert.equal(f.p.productionPopulation('a'),96);assert.equal(f.p.productionPopulation('x'),100)
  assert.deepEqual(after.started,['A']);assert.equal(after.pending.length,0)
  const replay=f.shared.advanceTo(367);assert.deepEqual(replay,after)
  scenarios.push({name:'annual-crossing-simultaneous-returns',arrivalDay:367,campaignsCompleted:2,replayIdempotent:true})
}
// Same-origin additional group: only its final arrival releases the reservation.
{
  const f=setup();startOld(f);f.shared.rollover(365);f.shared.addGroup(extra)
  f.shared.advanceTo(367);f.shared.beginEnd(endInput(367,true));verify(f,['a:w','x:w'])
  bad(f,()=>f.shared.recordStart(newWar),/invalid or reserved group/)
  f.shared.advanceTo(369);verify(f,['x:w']);assert.equal(f.p.productionPopulation('a'),96)
  f.shared.recordStart(newWar);verify(f,['a:new','x:w'])
  f.shared.advanceTo(371);verify(f,['a:new'])
  assert.equal(f.p.productionPopulation('a'),91)
  scenarios.push({name:'same-origin-last-release-then-new-start',newStartDay:369,oldCompleted:true})
}
// Reject skipped arrival before year boundary without mutating the common ledgers.
{
  const f=setup();startOld(f);f.shared.advanceTo(362);f.shared.beginEnd(endInput(362))
  bad(f,()=>f.shared.rollover(365),/process pre-boundary arrivals first/)
  f.shared.advanceTo(364);verify(f,['x:w'])
  f.shared.rollover(365);verify(f,['x:w'])
  f.shared.recordStart(newWar);verify(f,['a:new','x:w'])
  const invalid=nextEnd(365);invalid.eventId='end'
  bad(f,()=>f.shared.beginEnd(invalid),/invalid end event/)
  f.shared.advanceTo(366);verify(f,['a:new'])
  assert.equal(f.p.year,1)
  scenarios.push({name:'boundary-and-event-rejection-atomic',recovered:true,duplicateEventRejected:true})
}
console.log(JSON.stringify({stage:'WAR-07h-T3',policy:'V2',scenarios,maxPopulationResidual,maxReservationResidual,maxBindingResidual,gate:'shared-return-conditional-pass-full-integration-pending'},null,2))
