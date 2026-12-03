import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foodSupportedPopulation,populationPressure,diasporaConnection,stochasticPopulationRound,migrationTransitBalance} from '../src/models/sm03.mjs'
test('food import capacity',()=>{assert.equal(foodSupportedPopulation(100,50,20,10,10,2),65);assert.equal(foodSupportedPopulation(0,0,1,0,0,2),0);assert.throws(()=>foodSupportedPopulation(1,0,0,0,0,0),RangeError)})
test('population pressure zero capacity',()=>{assert.equal(populationPressure(120,100),1.2);assert.equal(populationPressure(1,0),Infinity);assert.equal(populationPressure(0,0),0)})
test('diaspora exact relaxation',()=>{assert.equal(diasporaConnection(.5,0,0,0,100),.5);assert.ok(Math.abs(diasporaConnection(1,.1,0,0,10)-Math.exp(-1))<1e-12);assert.ok(Math.abs(diasporaConnection(diasporaConnection(.2,.1,.2,1,2),.1,.2,1,3)-diasporaConnection(.2,.1,.2,1,5))<1e-12)})
test('stochastic rounding expectation',()=>{assert.equal(stochasticPopulationRound(3.25,.1),4);assert.equal(stochasticPopulationRound(3.25,.25),3);assert.equal(Array.from({length:100},(_,i)=>stochasticPopulationRound(3.25,(i+.5)/100)).reduce((a,b)=>a+b,0),325)})
test('migration transit conservation',()=>{assert.deepEqual(migrationTransitBalance(100,10,50,20,15),{origin:80,transit:15,destination:65});assert.throws(()=>migrationTransitBalance(100,0,50,10,11),RangeError)})
