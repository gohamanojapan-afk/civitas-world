import {test} from 'node:test'
import assert from 'node:assert/strict'
import {returnMigrationUtility,ethnicRelationProfile,socialContactProfile,trustAfterContact} from '../src/models/population-relations.mjs'
test('destination attachment reduces return utility',()=>{const w=Array(7).fill(1);assert.ok(returnMigrationUtility([1,1,1,1,1,1,0],w)>returnMigrationUtility([1,1,1,1,1,1,1],w))})
test('directional relations retain independent axes',()=>{assert.equal(ethnicRelationProfile(90,20,10,80,70).resentment,80);assert.throws(()=>ethnicRelationProfile(101,0,0,0,0))})
test('contact channels independent',()=>assert.equal(socialContactProfile(0,1,0,0,0,0).education,1))
test('contact may improve or worsen trust',()=>{assert.ok(trustAfterContact(.5,1,1,0,1)>.5);assert.ok(trustAfterContact(.5,1,0,1,1)<.5)})
test('no contact means no trust change',()=>assert.equal(trustAfterContact(.5,0,1,2,100),.5))
