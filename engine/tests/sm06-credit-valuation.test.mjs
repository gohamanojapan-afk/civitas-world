import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bankCreditProjection,nominalLoanRate,bankIncome,taylorRate,quantityIdentityResidual,discountedCashFlows,leveragedEquity} from '../src/models/sm06.mjs'
test('credit creation repayment and writeoff preserve balance sheet',()=>{const r=bankCreditProjection(900n,900n,100n,300n,60n,24n);assert.deepEqual(r,{loans:1116n,deposits:1140n,equity:76n});assert.equal(r.loans+100n,r.deposits+r.equity);assert.throws(()=>bankCreditProjection(0n,0n,0n,0n,1n,0n),RangeError)})
test('loan rate components',()=>assert.ok(Math.abs(nominalLoanRate(.01,.02,.03,.01,.01)-.08)<1e-12))
test('bank income',()=>assert.equal(bankIncome(20,5,10,30),-15))
test('Taylor candidate',()=>assert.ok(Math.abs(taylorRate(.02,.03,.02,.01,.5,.5)-.06)<1e-12))
test('quantity identity',()=>assert.equal(quantityIdentityResidual(100,2,4,50),0))
test('discounted cash flow',()=>assert.ok(Math.abs(discountedCashFlows([10],100,.1)-100)<1e-10))
test('leveraged losses',()=>assert.deepEqual(leveragedEquity(255,200),{equity:55,margin:55/255}))
