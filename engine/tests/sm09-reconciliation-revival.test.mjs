import {test} from 'node:test'
import assert from 'node:assert/strict'
import {doctrineDistance,reconciliationScore,religiousRevivalCapacity,pilgrimageSectorDemand,faithAffiliationAfter} from '../src/models/sm09.mjs'
test('doctrine distance symmetric and bounded',()=>{const a=Array(12).fill(0),b=Array(12).fill(100),w=Array(12).fill(1/12);assert.ok(Math.abs(doctrineDistance(a,b,w)-1)<1e-12);assert.equal(doctrineDistance(a,b,w),doctrineDistance(b,a,w));assert.equal(doctrineDistance(a,a,w),0)})
test('reconciliation trust increases score',()=>{const w=Array(5).fill(.2);assert.ok(reconciliationScore(.2,.3,.4,1,.5,w)>reconciliationScore(.2,.3,.4,0,.5,w))})
test('revival possible from preserved memory',()=>assert.equal(religiousRevivalCapacity([0,0,0,1,0,0],[0,0,0,1,0,0]),1))
test('pilgrimage demand by sector',()=>assert.deepEqual(pilgrimageSectorDemand(100,[2,3,0]),[200,300,0]))
test('no contact no propagation',()=>assert.equal(faithAffiliationAfter(.1,1,.7,0,.65,20,100,.15,.35),.1))
test('propagation approaches target',()=>{const f=t=>faithAffiliationAfter(.1,.6,.7,.4,.65,20,t,.15,.35);assert.ok(f(100)>f(50));assert.ok(f(100)<1)})
