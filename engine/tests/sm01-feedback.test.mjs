import {test} from 'node:test'
import assert from 'node:assert/strict'
import {asymmetricRelaxation,independentChangeRates,bistableRate,scaleBalance} from '../src/models/sm01.mjs'
test('decline faster than growth with shorter fall timescale',()=>assert.ok(100-asymmetricRelaxation(100,0,1,10,1)>asymmetricRelaxation(0,100,1,10,1)))
test('independent rates retained',()=>assert.deepEqual(independentChangeRates(10,4,2,3),{build:10,destruction:4,decay:2,recovery:3,net:7}))
test('bistable equilibria and direction',()=>{for(const x of [0,.4,1])assert.equal(bistableRate(x,.4,1)+0,0);assert.ok(bistableRate(.2,.4,1)<0);assert.ok(bistableRate(.6,.4,1)>0)})
test('scale burden eventually exceeds benefit',()=>{assert.ok(scaleBalance(1,10,1,1,1).net>0);assert.ok(scaleBalance(10,10,1,1,1).net<0)})
test('invalid parameters rejected',()=>{assert.throws(()=>bistableRate(1.1,.4,1));assert.throws(()=>asymmetricRelaxation(0,1,1,1,0));assert.throws(()=>scaleBalance(1,1,0,1,1))})
