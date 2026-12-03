import {test} from 'node:test'
import assert from 'node:assert/strict'
import {netWaterConsumption,riverSupplyChain,geographicalValueProfile,administrativeDistanceBurden} from '../src/models/sm02.mjs'
test('returned water excluded from consumption',()=>{assert.equal(netWaterConsumption(50,30),20);assert.throws(()=>netWaterConsumption(10,11))})
test('downstream shortage and conservation',()=>{const a=riverSupplyChain(100,[20,25,60]);assert.equal(a.reaches[2].unmet,5);assert.equal(a.outflow+a.reaches.reduce((s,r)=>s+r.consumed,0),100)})
test('upstream overdraw bounded',()=>assert.equal(riverSupplyChain(10,[20,10]).reaches[1].inflow,0))
test('independent geographical axes',()=>assert.deepEqual(geographicalValueProfile([1,0,1,0,1,0,1,0]),[1,0,1,0,1,0,1,0]))
test('effective distance burden',()=>{assert.equal(administrativeDistanceBurden([{population:100,distance:50,factor:2}],1,1,50),400);assert.equal(administrativeDistanceBurden([{population:0,distance:50,factor:2}],0,1,50),0)})
