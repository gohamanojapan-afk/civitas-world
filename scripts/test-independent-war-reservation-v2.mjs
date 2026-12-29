import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarPriorityLedger} from '../codex/src/independent-war-priority.mjs'
import {WarReservationLedger} from '../codex/src/independent-war-reservation.mjs'
import {WarReservationYear} from '../codex/src/independent-war-reservation-year.mjs'
import {WarReturnSync} from '../codex/src/independent-war-return-sync.mjs'
let maxPopulationResidual=0,maxReservationResidual=0
const scenarios=[]
const adjacency=[['a','b'],['x','a'],['a','z'],['b','c']]
const edges=[{i:'a',j:'b',distanceKm:40},{i:'a',j:'x',distanceKm:80}]
const newWar={warId:'new',actor:'A',target:'Z',allocations:[{tile:'a',side:'actor',population:5}],groups:[{id:'new-group',origin:'a',population:5,sm:.5}]}
function setup(){
  const p=new WarPopulationLedger(['a','b','c','x','z'].map(id=>({id,population:100})))
  const t=new WarTerritoryLedger({polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'B'},{id:'X',overlord:'A'},{id:'Z',overlord:null}],tiles:['a','b','c','x','z'].map(id=>({id,owner:id.toUpperCase()}))})
  const r=new WarReservationLedger({population:p})
  const y=new WarReservationYear({population:p,reservations:r,territory:t,adjacency})
  const legacy=new WarPriorityLedger({territory:t,population:p,adjacency,capacities:['a','b','c','x','z'].map(tile=>({tile,available:100}))})
  const start={warId:'w',actor:'A',target:'B',allocations:[{tile:'a',side:'actor',population:40},{tile:'x',side:'actor',population:20},{tile:'c',side:'target',population:12}],groups:[{id:'main',origin:'a',population:40,sm:.5},{id:'support',origin:'x',population:20,sm:.75},{id:'guard',origin:'c',population:12,sm:.25}]}
  y.recordStart(start);legacy.recordStart(start)
  p.recordRemaining('main',36);p.recordRemaining('guard',8)
  return {p,t,r,y,legacy}
}
function verify({p,r,y},expected){
  const snapshot=r.snapshot()
  for(const s of snapshot.population.settlements){
    maxPopulationResidual=Math.max(maxPopulationResidual,Math.abs(s.residual))
    assert.equal(s.residual,0);assert.ok([s.civilian,s.military,s.dead].every(n=>Number.isFinite(n)&&n>=0))
  }
  const got=snapshot.locks.map(l=>l.origin+':'+l.warId).sort()
  const want=[...expected].sort()
  const residual=got.filter(x=>!want.includes(x)).length+want.filter(x=>!got.includes(x)).length
  maxReservationResidual=Math.max(maxReservationResidual,residual);assert.deepEqual(got,want)
  assert.deepEqual(y.snapshot().population,p.snapshot())
}
function rejected(f,fn,pattern){const before=f.y.snapshot();assert.throws(fn,pattern);assert.deepEqual(f.y.snapshot(),before)}
function end(f,day,extra=false){
  const ids=['main','support','guard',...(extra?['extra']:[])]
  const sync=new WarReturnSync({population:f.p,campaigns:[{warId:'w',status:'continuing',groupIds:ids}],locks:f.r.snapshot().locks,day,legacyPriority:f.legacy})
  sync.beginEnd({warId:'w',eventId:'end',day,decision:{ended:true},
    positions:[{id:'main',atCenter:true,tile:'b'},{id:'support',atCenter:true,tile:'a'},{id:'guard',atCenter:true,tile:'c'},...(extra?[{id:'extra',atCenter:true,tile:'a'}]:[])],
    routes:[{id:'main',travelled:['a','b'],speedKmPerDay:20},{id:'support',travelled:['x','a'],speedKmPerDay:20},{id:'guard',travelled:['c'],speedKmPerDay:20},...(extra?[{id:'extra',travelled:['a'],speedKmPerDay:20}]:[])],edges})
  return sync
}
{
  const f=setup(),sync=end(f,54)
  verify(f,['a:w','x:w'])
  sync.advanceTo(56);verify(f,['x:w'])
  rejected(f,()=>sync.recordNewStart(f.legacy,newWar),/duplicate reservation/)
  f.y.recordStart(newWar);verify(f,['a:new','x:w'])
  // R2 has not been rebound to the new campaign: record the actual integration blocker.
  rejected(f,()=>sync.advanceTo(58),/incomplete live roster/)
  scenarios.push({name:'same-year-partial-release',newStartAllowed:true,otherReservationPreserved:true,legacyReturnRosterBlocked:true})
}
{
  const f=setup(),sync=end(f,363)
  sync.advanceTo(364);verify(f,['a:w','x:w'])
  f.y.rollover({endingYear:0,dayInYear:365});verify(f,['a:w','x:w'])
  rejected(f,()=>f.y.recordStart(newWar),/invalid or reserved group/)
  sync.advanceTo(365);verify(f,['x:w'])
  sync.advanceTo(367);verify(f,[])
  f.y.recordStart(newWar);verify(f,['a:new'])
  scenarios.push({name:'year-crossing-return',noResurrection:true,carryoverUntilArrival:true,newStartAllowed:true})
}
{
  const f=setup()
  f.y.rollover({endingYear:0,dayInYear:365})
  f.r.mobilize({warId:'w',id:'extra',origin:'a',population:8,sm:.25})
  verify(f,['a:w','c:w','x:w'])
  const sync=end(f,367,true)
  verify(f,['a:w','x:w'])
  assert.equal(f.p.productionPopulation('a'),60)
  sync.advanceTo(369);verify(f,['x:w']);assert.equal(f.p.productionPopulation('a'),96)
  sync.advanceTo(371);verify(f,[])
  scenarios.push({name:'multiple-same-origin-groups',lastReturnRelease:true,civilianA:96,explicitExtraBinding:true})
}
{
  const f=setup()
  const invalid={...newWar,allocations:[{tile:'z',side:'target',population:5},{tile:'a',side:'actor',population:5}],groups:[{id:'free',origin:'z',population:5,sm:.5},{id:'blocked',origin:'a',population:5,sm:.5}]}
  rejected(f,()=>f.y.recordStart(invalid),/invalid or reserved group/)
  verify(f,['a:w','c:w','x:w'])
  f.p.markReturning('main');f.r.returnHome({warId:'w',groupId:'main'})
  verify(f,['c:w','x:w'])
  rejected(f,()=>f.r.returnHome({warId:'w',groupId:'main'}),/invalid return/)
  f.y.finishActor('A');f.y.finishActor('B');f.y.finishActor('Z');f.y.finishActor('C')
  rejected(f,()=>f.y.recordStart({...newWar,actor:'X',target:'Z'}),/ancestor started this year/)
  scenarios.push({name:'atomicity-and-history',rejectedWithoutMutation:true,annualAncestorHistoryPreserved:true})
}
console.log(JSON.stringify({stage:'WAR-07h-S3',policy:'V2',scenarios,maxPopulationResidual,maxReservationResidual,gate:'conditional-pass-full-integration-blocked'},null,2))
