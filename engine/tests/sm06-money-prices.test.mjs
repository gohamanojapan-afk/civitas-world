import {test} from 'node:test'
import assert from 'node:assert/strict'
import {currencyTrustTarget,currencyChoiceProbabilities,moneyDemand,observedMoneyVelocity,fixedBasketPriceIndex,periodInflation} from '../src/models/sm06.mjs'
test('eight trust axes',()=>assert.equal(currencyTrustTarget(Array(8).fill(.5),Array(8).fill(.125)),.5))
test('currency choice stable and normalized',()=>{const p=currencyChoiceProbabilities([1000,1001],2);assert.ok(p[1]>p[0]);assert.ok(Math.abs(p[0]+p[1]-1)<1e-12);assert.deepEqual(currencyChoiceProbabilities([1,2],0),[.5,.5])})
test('separate money demands',()=>assert.equal(moneyDemand(100,20,30),150))
test('observed velocity',()=>{assert.equal(observedMoneyVelocity(500,100),5);assert.equal(observedMoneyVelocity(0,0),null)})
test('fixed basket index',()=>assert.equal(fixedBasketPriceIndex([{quantity:2,basePrice:10,currentPrice:15},{quantity:1,basePrice:10,currentPrice:10}]),40/30))
test('inflation and deflation',()=>{assert.equal(periodInflation(100,125),.25);assert.equal(periodInflation(100,75),-.25);assert.equal(periodInflation(0,1),null)})
