import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foodPopulationBalance,feasibleFoodConsumption} from '../src/models/food-population-balance.mjs'
const s=Object.freeze({population:100,food:1000})
const f=Object.freeze({births:5,deaths:2,arrivals:3,departures:4,produced:500,imported:100,exported:50,consumed:1200,discarded:20})
test('both stocks conserved',()=>assert.deepEqual(foodPopulationBalance(s,f),{population:102,food:330}))
test('invalid food flow rejects entire proposal',()=>{assert.throws(()=>foodPopulationBalance(s,{...f,consumed:2000}));assert.equal(s.population,100);assert.equal(s.food,1000)})
test('invalid population flow rejected',()=>assert.throws(()=>foodPopulationBalance(s,{...f,deaths:200})))
test('shortage bounded without forced mortality',()=>{const c=feasibleFoodConsumption(100,0,0,0,0,150);assert.deepEqual(c,{consumed:100,unmet:50,remaining:0});assert.deepEqual(foodPopulationBalance({population:100,food:100},{...f,births:0,deaths:0,arrivals:0,departures:0,produced:0,imported:0,exported:0,discarded:0,consumed:c.consumed}),{population:100,food:0})})
test('negative or fractional quantities rejected',()=>{assert.throws(()=>feasibleFoodConsumption(100,0,0,0,0,-1));assert.throws(()=>foodPopulationBalance(s,{...f,produced:.5}))})
