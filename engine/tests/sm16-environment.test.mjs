import {test} from 'node:test'
import assert from 'node:assert/strict'
import {forestBiomassRate,forestStockProfile,mineralReserveAfter,environmentalLoads,pollutionAfter,pollutionTransfer,ecosystemHealth} from '../src/models/sm16.mjs'
test('forest equilibrium',()=>assert.equal(forestBiomassRate(100,100,.1,5,0,0),-5))
test('forest area separate',()=>assert.deepEqual(forestStockProfile(20,100,500),{area:20,biomass:500,cover:.2}))
test('discovery conserves reserves',()=>{assert.deepEqual(mineralReserveAfter(100,20,30,10),{actual:90,known:40});assert.throws(()=>mineralReserveAfter(100,20,81,0))})
test('eight loads',()=>assert.deepEqual(environmentalLoads([1,0,2,0,3,0,4,0]),[1,0,2,0,3,0,4,0]))
test('pollution decay',()=>{assert.ok(Math.abs(pollutionAfter(100,0,.1,0,10)-100/Math.E)<1e-12);assert.equal(pollutionAfter(1,0,0,2,1),0)})
test('transfer conservation',()=>assert.deepEqual(pollutionTransfer(100,20,30),{origin:70,destination:50}))
test('ecosystem weights',()=>{assert.equal(ecosystemHealth([1,0,0,0,0],[.2,.2,.2,.2,.2]),.2);assert.throws(()=>ecosystemHealth(Array(5).fill(1),Array(5).fill(1)))})
