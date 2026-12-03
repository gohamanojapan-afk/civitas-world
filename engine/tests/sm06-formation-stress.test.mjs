import {test} from 'node:test'
import assert from 'node:assert/strict'
import {moneyFormationHazard,bankStress,foreignCurrencyValue} from '../src/models/sm06.mjs'
test('formation hazard midpoint and monotonicity',()=>{assert.equal(moneyFormationHazard(2,5,1,5),1);assert.ok(moneyFormationHazard(2,6,1,5)>1);assert.equal(moneyFormationHazard(2,1e308,0,-1e308),1)})
test('solvent bank can lack liquidity',()=>assert.deepEqual(bankStress(100n,90n,5n,20n),{equity:10n,liquidityGap:15n,insolvent:false}))
test('foreign debt valuation',()=>assert.equal(foreignCurrencyValue(-100,150),-15000))
