import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dependencyRatio,ethnicShares,inheritedIdentity,languageProficiency,culturalDistance,socialIntegration,ethnicFormationScore} from '../src/models/sm03.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
test('dependency ratio',()=>{assert.equal(dependencyRatio(20,60,10),.5);assert.equal(dependencyRatio(1,0,0),Infinity)})
test('ethnic shares',()=>{assert.deepEqual(ethnicShares([30,70]),[.3,.7]);assert.deepEqual(ethnicShares([0,0]),[0,0])})
test('identity inheritance',()=>{close(inheritedIdentity([100,0,0,0],[.4,.2,.25,.15]),40);assert.throws(()=>inheritedIdentity([101,0,0,0],[1,1,1,1]),RangeError)})
test('language acquisition',()=>{close(languageProficiency(0,1,1,0,1),1-Math.exp(-1));close(languageProficiency(1,0,0,1,1),Math.exp(-1))})
test('cultural distance',()=>{close(culturalDistance(1,1,1,1,0,0,1),Math.exp(-1));close(culturalDistance(0,0,0,0,1,1,1),1-Math.exp(-1))})
test('six integration axes remain independent',()=>{const axes=Array.from({length:6},(_,i)=>({current:.5,alpha:1,contact:i===0?1:0,trust:1,beta:1,exclusion:i===1?1:0}));const r=socialIntegration(axes,1);assert.ok(r[0]>.5&&r[1]<.5);assert.deepEqual(r.slice(2),[.5,.5,.5,.5]);assert.equal(axes[0].current,.5)})
test('formation score is not an event',()=>{close(ethnicFormationScore([100,0,0,0,0],[.3,.2,.2,.2,.1]),30)})
