import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MODEL_SECTIONS,validateModelDescription,eligibleHazard,feedbackLoopGain} from '../src/models/model-contract.mjs'
test('all twelve sections required',()=>{const d=Object.fromEntries(MODEL_SECTIONS.map(k=>[k,'documented']));assert.equal(validateModelDescription(d),true);delete d.Input;assert.throws(()=>validateModelDescription(d))})
test('ineligible hazard zero regardless of rate',()=>{assert.equal(eligibleHazard(100,false),0);assert.equal(eligibleHazard(2,true),2);assert.throws(()=>eligibleHazard(-1,false))})
test('reinforcing and balancing loop signs',()=>{assert.deepEqual(feedbackLoopGain([2,-1,-2]),{gain:4,direction:'reinforcing'});assert.equal(feedbackLoopGain([2,-1]).direction,'balancing');assert.equal(feedbackLoopGain([0,1]).direction,'neutral')})
test('invalid gains rejected',()=>{assert.throws(()=>feedbackLoopGain([]));assert.throws(()=>feedbackLoopGain([Infinity]))})
