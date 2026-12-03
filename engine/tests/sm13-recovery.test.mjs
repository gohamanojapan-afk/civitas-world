import {test} from 'node:test'
import assert from 'node:assert/strict'
import {occupationFiscalBalance,warOutcomeProfile,recoveryCapacity,outstandingWarDebt,civilizationRecoveryProfile,territorialStateProfile} from '../src/models/sm13.mjs'
test('occupation can be fiscally negative',()=>assert.deepEqual(occupationFiscalBalance(10n,[5n,5n,5n,5n]),{cost:20n,balance:-10n}))
test('outcomes independent',()=>assert.deepEqual(warOutcomeProfile([1,0,0,1,0,1]),[1,0,0,1,0,1]))
test('recovery weights external',()=>assert.ok(Math.abs(recoveryCapacity(Array(10).fill(.5),Array(10).fill(.1))-.5)<1e-12))
test('debt persists after war',()=>{assert.equal(outstandingWarDebt(100n,0n,0n),100n);assert.throws(()=>outstandingWarDebt(100n,0n,101n))})
test('civilization functions independent',()=>assert.deepEqual(civilizationRecoveryProfile([0,1,1,1,1]),[0,1,1,1,1]))
test('territorial axes independent',()=>assert.deepEqual(territorialStateProfile([1,1,0,0,0]),[1,1,0,0,0]))
