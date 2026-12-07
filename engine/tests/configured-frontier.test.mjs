import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredFrontierAfter as frontier,configuredFrontierOrganization as org,configuredFrontierRecovery as recovery,configuredFrontierAutonomyRate as autonomy,configuredDomesticBurden as burden,configuredFrontierLineages as lineages} from '../src/models/configured-frontier.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('SM14 frontier and governance rates are independently connected',()=>{close(frontier({current:0,governance:0,years:1}),1-Math.exp(-.12));close(frontier({current:1,governance:1,years:1}),Math.exp(-.08));assert.throws(()=>frontier({current:0,governance:0,years:1},{legacyFrontierMultiplier:1.3}))})
test('organization probability does not create political entities',()=>{const a={score:.5,threshold:.5,base:.2,sensitivity:5,years:1,eligible:true};close(org(a,{organizationMultiplier:2}),1-Math.exp(-.2));assert.equal(org({...a,eligible:false}),0)})
test('recovery is bounded by existing resources and maximum',()=>{const a={maximum:100,recoveryPotential:40,availability:{labor:1,capital:.5,material:1,energy:1,technology:1}};assert.equal(recovery(a),20);assert.equal(recovery(a,{economicRecoveryMultiplier:2}),40);assert.equal(recovery(a,{economicRecoveryMultiplier:20}),100)})
test('autonomy and domestic burden scales separate',()=>{close(autonomy(.1,{autonomyMultiplier:2}),.2);assert.deepEqual(burden({demands:[2,3],available:8},{domesticBurdenMultiplier:2}),{demand:10,burden:1.25,unmet:2,remaining:0})})
test('original six lineages inherited from SM10',()=>{const a=['a','b','c','d','e','f'];assert.deepEqual(lineages(a),a);assert.throws(()=>lineages(a.slice(1)));assert.throws(()=>lineages(a,{originalLineages:7}))})
