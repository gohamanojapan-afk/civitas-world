import {test} from 'node:test'
import assert from 'node:assert/strict'
import {assetPriceAfter,collateralHeadroom,marginRestoration,realDebtBurden,refinancingGap,internationalCurrencyScore,lendingHeadroom} from '../src/models/sm06.mjs'
import {productiveCapitalAfter} from '../src/models/sm05.mjs'
test('valuation convergence and momentum',()=>{assert.ok(assetPriceAfter(100,150,0,0,[0,.5,0])>100);assert.ok(assetPriceAfter(100,100,0,1,[0,0,.1])>100)})
test('collateral contraction',()=>{assert.equal(collateralHeadroom(100,40,.6),20);assert.equal(collateralHeadroom(50,40,.6),0)})
test('margin restoration by repayment or sale',()=>{const r=marginRestoration(100,80,.25);assert.equal(r.cashRepayment,5);assert.equal(r.saleForRepayment,20);assert.equal(marginRestoration(50,80,.25).uncoveredDebt,30)})
test('debt deflation',()=>assert.equal(realDebtBurden(100,.5),200))
test('refinancing shortfall',()=>assert.equal(refinancingGap(100,10,20,50),40))
test('currency score',()=>assert.equal(internationalCurrencyScore(Array(8).fill(.5),Array(8).fill(.125)),.5))
test('credit loss constrains completed capital investment scenario',()=>{const before=lendingHeadroom(100,1000,.08,1,500,500);const after=lendingHeadroom(80,1000,.08,1,500,500);assert.ok(productiveCapitalAfter(1000,before,10)>productiveCapitalAfter(1000,after,10))})
