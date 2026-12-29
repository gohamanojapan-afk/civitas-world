import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarReservationLedger} from '../codex/src/independent-war-reservation.mjs'
const p=new WarPopulationLedger([{id:'a',population:100},{id:'b',population:80}])
const r=new WarReservationLedger({population:p})
let maxPopulationResidual=0
const verify=()=>{for(const s of r.snapshot().population.settlements){maxPopulationResidual=Math.max(maxPopulationResidual,Math.abs(s.residual));assert.equal(s.residual,0)}}
const deploy=(id,origin,warId,population)=>r.mobilize({id,origin,warId,population,sm:.5})
const reject=fn=>{const before=JSON.stringify(r.snapshot());assert.throws(fn);assert.equal(JSON.stringify(r.snapshot()),before);verify()}
deploy('main','a','w',30);deploy('extra','a','w',10);deploy('other','b','z',20)
assert.equal(r.reservationOwner('a'),'w');assert.equal(r.reservationOwner('b'),'z');verify()
reject(()=>deploy('conflict','a','z',5));reject(()=>deploy('oversize','a','w',100));reject(()=>deploy('main','a','w',1))
assert.equal(deploy('zero','a','w',0),null);verify()
p.recordRemaining('main',25);p.markReturning('main');r.returnHome({warId:'w',groupId:'main'})
assert.equal(r.reservationOwner('a'),'w');assert.equal(p.productionPopulation('a'),85);verify()
reject(()=>r.returnHome({warId:'w',groupId:'main'}))
p.markReturning('extra');reject(()=>r.returnHome({warId:'z',groupId:'extra'}))
r.returnHome({warId:'w',groupId:'extra'});assert.equal(r.reservationOwner('a'),null);assert.equal(r.reservationOwner('b'),'z')
assert.equal(p.productionPopulation('a'),95);verify()
deploy('new','a','z',5);assert.equal(r.reservationOwner('a'),'z');verify()
const restored=new WarReservationLedger({population:p,bindings:r.snapshot().bindings})
assert.deepEqual(restored.snapshot(),r.snapshot())
assert.throws(()=>new WarReservationLedger({population:p}))
console.log(JSON.stringify({conditions:4,maxPopulationResidual,finalCivilianA:p.productionPopulation('a'),finalLocks:r.snapshot().locks},null,2))
