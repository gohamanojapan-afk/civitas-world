import {test} from 'node:test'
import assert from 'node:assert/strict'
import {regionalTemperature,atmosphericStockAfter,climateTemperatureAfter,soilFertilityAfter,climateCropOutput,watershedStockAfter,waterSatisfaction,seasonalTemperatureOffset} from '../src/models/sm16.mjs'
test('temperature components additive and opposite seasons',()=>{assert.equal(regionalTemperature(10,2,1,-1,3),15);assert.equal(seasonalTemperatureOffset(5,0,Math.PI),-5)})
test('atmospheric stock conserved',()=>{assert.equal(atmosphericStockAfter(100,10,5,8),107);assert.throws(()=>atmosphericStockAfter(1,0,0,2))})
test('climate equilibrium and zero feedback',()=>{assert.equal(climateTemperatureAfter(2,4,0,10,2,100),2);assert.equal(climateTemperatureAfter(0,4,0,10,0,5),2)})
test('soil recovery bounded',()=>{assert.ok(soilFertilityAfter(.2,.1,0,0,10)>.2);assert.equal(soilFertilityAfter(.2,0,0,1,10),0)})
test('crop water limitation',()=>assert.equal(climateCropOutput(100,1,.5,1,1),50))
test('watershed volume conservation',()=>{assert.equal(watershedStockAfter(100,{precipitation:20,inflow:10,outflow:15,evaporation:5,consumption:10}),100);assert.throws(()=>watershedStockAfter(0,{precipitation:0,inflow:0,outflow:1,evaporation:0,consumption:0}))})
test('water satisfaction bounded',()=>{assert.equal(waterSatisfaction(5,10),.5);assert.equal(waterSatisfaction(0,0),1)})
