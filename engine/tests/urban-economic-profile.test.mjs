import {test} from 'node:test'
import assert from 'node:assert/strict'
import {INDUSTRY_CLASSES,industryClassification,urbanMigrationSignals,urbanCenterProfile,livingStandardProfile,realOutputGrowth} from '../src/models/urban-economic-profile.mjs'
test('twelve classes and extensible industry IDs',()=>{assert.equal(INDUSTRY_CLASSES.length,12);assert.equal(industryClassification('new-product','製造業',4).id,'new-product');assert.throws(()=>industryClassification('x','製造業',5))})
test('services need no material production layer',()=>assert.equal(industryClassification('school','情報・学術',null).layer,null))
test('urban signals independent of population mutation',()=>assert.deepEqual(urbanMigrationSignals(1,0,.5,.2),{employment:1,housing:0,wages:.5,services:.2}))
test('capital and largest city can differ',()=>assert.equal(urbanCenterProfile('a','b','c',null,'d').largest,'b'))
test('living standard retains nonincome dimensions',()=>assert.equal(livingStandardProfile(1,0,1,1,1,1,1,1).nutrition,0))
test('growth permits contraction and undefined zero base',()=>{assert.equal(realOutputGrowth(100,50),-.5);assert.equal(realOutputGrowth(0,50),null)})
