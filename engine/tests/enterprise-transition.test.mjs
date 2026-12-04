import {test} from 'node:test'
import assert from 'node:assert/strict'
import {industrialTechnologyCapacity,enterpriseReorganization,localEconomicBalance} from '../src/models/enterprise-transition.mjs'
test('imported adoption does not create domestic capacity',()=>assert.equal(industrialTechnologyCapacity(100,1,1,1,{knowledge:10,application:1,production:0,adoption:1}).capacity,0))
test('capacity respects equipment constraints',()=>assert.equal(industrialTechnologyCapacity(100,.5,.5,1,{knowledge:10,application:1,production:1,adoption:0}).capacity,25))
test('merger preserves additive stocks',()=>assert.equal(enterpriseReorganization([{equipment:10n},{equipment:20n}], [{equipment:30n}]),true))
test('split cannot duplicate assets',()=>assert.equal(enterpriseReorganization([{equipment:10n}],[{equipment:10n},{equipment:10n}]),false))
test('local economy independent of state status',()=>assert.equal(localEconomicBalance(100,10,80,20,5),5))
