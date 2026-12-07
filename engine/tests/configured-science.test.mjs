import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configuredResearchProjection as research,configuredScienceAdoption as adoption} from '../src/models/configured-science.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
const r={inputs:[4,8,16],environment:.5,complexity:2,scale:3,complexityCoefficient:.2,earlyEligible:false}
test('source research exponents and diminishing returns',()=>{const a=research(r),cap=.5*4**.5*8**.3*16**.2;close(a.capacity,cap);close(a.output,3*cap**.7/1.4)})
test('early research advantage conditional and within candidate range',()=>{close(research({...r,earlyEligible:true,earlyMultiplier:4}).output,research(r).output*4);assert.throws(()=>research({...r,earlyEligible:true,earlyMultiplier:6}));assert.throws(()=>research({...r,earlyMultiplier:4}));assert.throws(()=>research({...r,earlyEligible:undefined}))})
test('research resource absence produces no default output',()=>{assert.equal(research({...r,inputs:[0,8,16]}).output,0)})
test('technology adoption cannot force secularization',()=>{const a={current:.5,conditions:0,years:1,capacity:1};const r=adoption(a);assert.ok(r.adoption<.5);assert.equal(r.automaticSecularization,0);assert.throws(()=>adoption(a,{automaticSecularization:.1}));assert.equal(adoption({...a,current:0},{initialAdoptionRate:0}).adoption,0)})
