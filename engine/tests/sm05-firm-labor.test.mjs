import {test} from 'node:test'
import assert from 'node:assert/strict'
import {operatingProfit,productiveCapitalAfter,laborBalance,laborMarketBalance,firmFinancialDiagnostics,aggregateValueAdded} from '../src/models/sm05.mjs'
test('operating profit',()=>{assert.equal(operatingProfit(100,30,40,10,5),15);assert.equal(operatingProfit(10,20,0,0,0),-10)})
test('only completed investment enters capital',()=>{assert.equal(productiveCapitalAfter(100,20,4),116);assert.throws(()=>productiveCapitalAfter(100,0,101),RangeError)})
test('labor conservation',()=>{assert.deepEqual(laborBalance(100,[30,50]),{assigned:80,unassigned:20});assert.throws(()=>laborBalance(100,[60,50]),RangeError)})
test('structural mismatch',()=>assert.deepEqual(laborMarketBalance(100,120,80),{employed:80,unemployed:20,vacancies:40}))
test('liquidity independent of equity',()=>{assert.deepEqual(firmFinancialDiagnostics(5,10,100,30),{liquidityGap:5,equity:70});assert.deepEqual(firmFinancialDiagnostics(20,10,30,50),{liquidityGap:0,equity:-20})})
test('value added avoids double counting',()=>assert.equal(aggregateValueAdded([{output:100,intermediate:0},{output:250,intermediate:100},{output:600,intermediate:250}]),600))
