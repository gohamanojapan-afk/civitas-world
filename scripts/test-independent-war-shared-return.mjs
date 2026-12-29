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
{
  const f=setup();startOld(f);verify(f,['a:w','c:w','x:w'])
  f.shared.advanceTo(54);f.shared.beginEnd(endInput(54));verify(f,['a:w','x:w'])
  f.shared.advanceTo(56);verify(f,['x:w'])
  f.shared.recordStart(newWar);verify(f,['a:new','x:w'])
  const newBefore=f.p.snapshot().groups.find(g=>g.id==='new-group')
  f.shared.advanceTo(58);const s=verify(f,['a:new'])
  assert.deepEqual(f.p.snapshot().groups.find(g=>g.id==='new-group'),newBefore)
  assert.equal(s.campaigns.find(c=>c.warId==='w').status,'ready-for-postwar')
  assert.equal(s.campaigns.find(c=>c.warId==='new').status,'continuing')
  assert.equal(s.pending.length,0)
  scenarios.push({name:'new-campaign-does-not-block-existing-returns',oldCompleted:true,newUnchanged:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(363);f.shared.beginEnd(endInput(363));verify(f,['a:w','x:w'])
  f.shared.advanceTo(364);bad(f,()=>f.shared.advanceTo(365),/clock or year/)
  f.shared.rollover(365);verify(f,['x:w']);assert.equal(f.p.year,1)
  bad(f,()=>f.shared.rollover(365),/invalid boundary/)
  f.shared.recordStart(newWar);verify(f,['a:new','x:w'])
  f.shared.advanceTo(367);verify(f,['a:new'])
  scenarios.push({name:'annual-boundary-precedes-arrival',year:f.p.year,staleLockResurrected:false})
}
{
  const f=setup();startOld(f);f.shared.rollover(365);f.shared.addGroup(extra);verify(f,['a:w','c:w','x:w'])
  f.shared.advanceTo(367);f.shared.beginEnd(endInput(367,true));verify(f,['a:w','x:w'])
  assert.equal(f.p.productionPopulation('a'),60)
  f.shared.advanceTo(369);verify(f,['x:w']);assert.equal(f.p.productionPopulation('a'),96)
  f.shared.advanceTo(371);verify(f,[])
  scenarios.push({name:'same-origin-last-group-release',civilianA:96})
}
{
  const f=setup()
  const duplicate=new WarPopulationLedger(['a','b','c','x','z'].map(id=>({id,population:100})))
  assert.deepEqual(duplicate.snapshot(),f.p.snapshot())
  assert.throws(()=>new WarReservationYear({population:duplicate,reservations:f.r,territory:f.t,adjacency}),/population mismatch/)
  const other=new WarReservationLedger({population:f.p})
  assert.throws(()=>new WarSharedReturn({population:f.p,reservations:other,annual:f.a,day:0}),/different live ledgers/)
  startOld(f);f.shared.rollover(365)
  const wrong=endInput(365);wrong.routes[1].travelled=['x','z']
  bad(f,()=>f.shared.beginEnd(wrong),/invalid travelled route/)
  const mixed=endInput(365);mixed.routes[1].id='new-group'
  bad(f,()=>f.shared.beginEnd(mixed),/incomplete return/)
  f.shared.beginEnd(endInput(365))
  bad(f,()=>f.shared.addGroup(extra),/not continuing/)
  bad(f,()=>f.shared.beginEnd(endInput(365)),/invalid end event/)
  bad(f,()=>f.shared.recordStart(start),/duplicate campaign/)
  f.shared.advanceTo(369);verify(f,[])
  bad(f,()=>f.shared.advanceTo(368),/invalid clock/)
  const g=setup();g.p.mobilize({id:'unbound',origin:'a',population:5,sm:.5})
  const before=g.p.snapshot()
  assert.throws(()=>g.shared.advanceTo(1),/unbound active group/)
  assert.deepEqual(g.p.snapshot(),before)
  scenarios.push({name:'rejections-atomic-and-identity',duplicateEvent:true,wrongRoute:true,unbound:true,equalSeparateLedger:true,afterEndAddition:true})
}
{
  const f=setup();startOld(f);f.shared.advanceTo(54);f.shared.beginEnd(endInput(54))
  const input={ownership:f.t.snapshot(),occupied:[],actor:'A',enemyRoot:'B',target:'C',defeated:true,negotiating:true,lossesPosted:true,current:{polity:'B',expected:20,distance:10},alternative:{polity:'A',expected:10,distance:1}}
  bad(f,()=>f.shared.realign('w',input),/all campaign groups/)
  f.shared.advanceTo(58);verify(f,[])
  assert.equal(f.shared.realign('w',input).status,'realigned')
  f.shared.finishActor('A');f.shared.finishActor('B');f.shared.finishActor('Z');f.shared.finishActor('C')
  bad(f,()=>f.shared.recordStart({warId:'x',actor:'X',target:'Z',allocations:[{tile:'x',side:'actor',population:5}],groups:[{id:'x-new',origin:'x',population:5,sm:.5}]}),/ancestor started/)
  verify(f,[])
  scenarios.push({name:'annual-history-and-postwar-gate',historyPreserved:true,realignmentAfterReturn:true})
}
console.log(JSON.stringify({stage:'WAR-07h-T2',policy:'V1',scenarios,maxPopulationResidual,maxReservationResidual,maxBindingResidual},null,2))
