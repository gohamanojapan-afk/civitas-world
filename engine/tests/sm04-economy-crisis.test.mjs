import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foodPriceAfter,farmProfit,requiredFarmLabor,famineSeverity,farmRecoveryCapacity,foodSurplus,reserveDepletionTime,cropSwitchUtility} from '../src/models/sm04.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('price equilibrium and scarcity',()=>{close(foodPriceAfter(10,100,100,1,[0,0,0],[1,1,1,1],1),10);assert.ok(foodPriceAfter(10,100,50,1,[0,0,0],[1,1,1,1],1)>10);assert.ok(foodPriceAfter(10,50,100,1,[0,0,0],[1,1,1,1],1)<10)})
test('farm profit can be negative',()=>{assert.equal(farmProfit(2,100,50,40,20,10,5),75);assert.equal(farmProfit(1,10,20,0,0,0,0),-10)})
test('required labor',()=>{assert.equal(requiredFarmLabor(100,5),20);assert.equal(requiredFarmLabor(100,0),null);assert.equal(requiredFarmLabor(0,0),0)})
test('famine severity',()=>{close(famineSeverity([1,0,0,0],[.35,.25,.2,.2]),.35);assert.throws(()=>famineSeverity([1,1,1,1],[1,1,1,1]),RangeError)})
test('recovery bottleneck',()=>{close(farmRecoveryCapacity(Array(6).fill(.5)),.5);assert.equal(farmRecoveryCapacity([1,1,1,1,1,0]),0)})
test('food surplus and deficit',()=>{assert.equal(foodSurplus(100,60,10,10),20);assert.equal(foodSurplus(50,60,10,10),-30)})
test('reserve depletion',()=>{assert.equal(reserveDepletionTime(120,40,100),2);assert.equal(reserveDepletionTime(120,100,100),null)})
test('crop utility',()=>assert.equal(cropSwitchUtility(-10,5,2),-17))
