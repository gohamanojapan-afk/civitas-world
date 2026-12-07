import test from 'node:test';
import assert from 'node:assert/strict';
import {describeOutcomeUncertainty,describeInformationSeparation} from '../src/war-uncertainty.mjs';
test('abstract assessment never fixes outcome or commits effects',()=>{
 const x={warId:'w',assessmentRef:'a'};
 const r=describeOutcomeUncertainty(x);
 assert.equal(r.automaticOutcome,false);assert.equal(r.outcome,null);assert.equal(r.hazard,null);assert.deepEqual(r.effects,[]);assert.equal(r.committed,false);
 assert.throws(()=>describeOutcomeUncertainty({...x,assessmentRef:''}));
});
test('actual and estimated evidence remain distinct and observer-specific',()=>{
 const x={warId:'w',actualRef:'a',estimatedRef:'e',observerId:'o'};
 const r=describeInformationSeparation(x);
 assert.equal(r.actualRef,'a');assert.equal(r.estimatedRef,'e');assert.equal(r.observerId,'o');assert.equal(r.estimateVerified,false);assert.equal(r.committed,false);
 assert.throws(()=>describeInformationSeparation({...x,estimatedRef:'a'}));assert.throws(()=>describeInformationSeparation({...x,observerId:null}));
});
