import {test} from 'node:test'
import assert from 'node:assert/strict'
import {populationTransfer,warFiscalBalance,outstandingWarDebt,occupationFiscalBalance,warFatigueAfter,recoveryCapacity} from '../src/models/sm13.mjs'
test('population returns to original stocks after reversible transfer',()=>{const a=populationTransfer(900,100,200,0);assert.deepEqual(populationTransfer(a.civilian,a.military,0,200),{civilian:900,military:100})})
test('balanced wartime cash does not extinguish debt',()=>{assert.equal(warFiscalBalance(50n,40n,10n,100n),0n);assert.equal(outstandingWarDebt(20n,40n,0n),60n);assert.equal(occupationFiscalBalance(10n,[5n,5n,5n,5n]).balance,-10n)})
test('fatigue time subdivision consistent',()=>{const a=warFatigueAfter(.2,.3,.1,2);assert.ok(Math.abs(warFatigueAfter(a,.3,.1,3)-warFatigueAfter(.2,.3,.1,5))<1e-12)})
test('recovery independent of prior fiscal deficit',()=>{assert.ok(recoveryCapacity(Array(10).fill(.8),Array(10).fill(.1))>.79)})
