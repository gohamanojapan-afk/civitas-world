import {test} from 'node:test'
import assert from 'node:assert/strict'
import {renewableStockStep,transportCapacityBalance,transportInvestmentNPV,hubDemand} from '../src/models/sm02.mjs'
test('harvest bounded by stock',()=>assert.deepEqual(renewableStockStep(10,100,0,20,1),{stock:0,harvested:10,naturalChange:0,unmet:10}))
test('natural growth stock balance',()=>{const a=renewableStockStep(50,100,.1,2,1);assert.ok(a.naturalChange>0);assert.ok(Math.abs(a.stock+a.harvested-50-a.naturalChange)<1e-12)})
test('shared transport capacity',()=>assert.deepEqual(transportCapacityBalance(100,[40,40],[1,2]),{used:120,remaining:0,excess:20}))
test('investment discounted cash flows',()=>assert.ok(Math.abs(transportInvestmentNPV(100,[121],[0],.1)-10)<1e-12))
test('hub demand normalized',()=>assert.equal(hubDemand([1,0,1,0],[.25,.25,.25,.25]),.5))
