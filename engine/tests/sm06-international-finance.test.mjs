import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lendingHeadroom,bondPresentValue,purchasingPowerParity,exchangeRateAfter,internationalBalanceResidual,externalNetAssetsAfter,fiscalBalances,realDisposableIncome} from '../src/models/sm06.mjs'
test('capital and liquidity constraints',()=>{assert.ok(Math.abs(lendingHeadroom(100,1000,.08,1,500,500)-250)<1e-9);assert.equal(lendingHeadroom(100,1000,.08,1,50,500),50);assert.equal(lendingHeadroom(-1,1000,.08,1,500,500),0)})
test('bond par and yield sensitivity',()=>{assert.ok(Math.abs(bondPresentValue([5,5],100,.05)-100)<1e-9);assert.ok(bondPresentValue([5,5],100,.1)<100)})
test('PPP basket ratio',()=>assert.equal(purchasingPowerParity(150,1),150))
test('FX adjustment toward PPP',()=>{const r=exchangeRateAfter(100,150,0,0,[0,.5,0]);assert.ok(r>100&&r<150)})
test('international balance sign',()=>{assert.equal(internationalBalanceResidual(100n,20n,120n),0n);assert.equal(internationalBalanceResidual(100n,20n,110n),10n)})
test('external valuation separate from flows',()=>assert.equal(externalNetAssetsAfter(100n,20n,-30n,5n),95n))
test('primary and overall balances',()=>assert.deepEqual(fiscalBalances(100,90,20),{primary:10,overall:-10}))
test('real disposable income',()=>assert.equal(realDisposableIncome([100,20,0,0,0,10],10,1.2),100))
