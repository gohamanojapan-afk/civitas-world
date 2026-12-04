import {test} from 'node:test'
import assert from 'node:assert/strict'
import {firmFormationHazard,assetSuccession,laborMobilityUtility,classEconomicProfile} from '../src/models/firm-mobility.mjs'
test('formation eligibility and demand',()=>{const w=Array(5).fill(1);assert.equal(firmFormationHazard(w,w,1,2,false),0);assert.ok(firmFormationHazard(w,w,1,2,true)>firmFormationHazard(w.map(()=>-1),w,1,2,true))})
test('assets remain after failure',()=>assert.deepEqual(assetSuccession(100n,30n,20n),{transferred:30n,abandoned:20n,remaining:50n}))
test('overtransfer rejected',()=>assert.throws(()=>assetSuccession(100n,90n,20n)))
test('mobility costs reduce utility',()=>assert.ok(laborMobilityUtility(1,1,1,0,[1,1,1,1])>laborMobilityUtility(1,1,1,1,[1,1,1,1])))
test('class axes independent',()=>assert.deepEqual(classEconomicProfile(1,0,.5),{industry:1,income:0,ownership:.5}))
