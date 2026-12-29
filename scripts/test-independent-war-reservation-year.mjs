import assert from 'node:assert/strict'
import {WarPopulationLedger} from '../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from '../codex/src/independent-war-territory.mjs'
import {WarReservationLedger} from '../codex/src/independent-war-reservation.mjs'
import {WarReservationYear} from '../codex/src/independent-war-reservation-year.mjs'
const p=new WarPopulationLedger(['a','b','c','d'].map(id=>({id,population:100})))
const t=new WarTerritoryLedger({polities:[{id:'A',overlord:null},{id:'B',overlord:null},{id:'C',overlord:'A'},{id:'D',overlord:null}],tiles:[{id:'a',owner:'A'},{id:'b',owner:'B'},{id:'c',owner:'C'},{id:'d',owner:'D'}]})
const r=new WarReservationLedger({population:p})
const y=new WarReservationYear({population:p,reservations:r,territory:t,adjacency:[['a','b'],['c','d'],['b','c']]})
const start=(warId,actor,target,origin)=>y.recordStart({warId,actor,target,allocations:[{tile:origin,side:'actor',population:10}],groups:[{id:warId,origin,population:10,sm:.5}]})
const bad=fn=>{const s=y.snapshot();assert.throws(fn);assert.deepEqual(y.snapshot(),s)}
start('w','A','B','c');p.markReturning('w');r.returnHome({warId:'w',groupId:'w'})
assert.equal(r.reservationOwner('c'),null)
y.finishActor('A');start('v','B','A','b');p.markReturning('v')
y.finishActor('B');y.finishActor('D');bad(()=>start('blocked','C','D','c'))
y.rollover({endingYear:0,dayInYear:365})
assert.equal(r.reservationOwner('c'),null);assert.equal(r.reservationOwner('b'),'v')
bad(()=>y.rollover({endingYear:0,dayInYear:365}))
y.finishActor('A');bad(()=>start('busy','B','A','b'))
r.returnHome({warId:'v',groupId:'v'});start('new','B','A','b')
assert.equal(r.reservationOwner('b'),'new');assert.equal(p.productionPopulation('b'),90)
const maxPopulationResidual=Math.max(...p.snapshot().settlements.map(s=>Math.abs(s.residual)))
assert.equal(maxPopulationResidual,0)
console.log(JSON.stringify({conditions:4,year:y.snapshot().year,maxPopulationResidual,locks:r.snapshot().locks},null,2))
