import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/person-reassessment-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('symbolization separates fact and interpretation without universal recognition',()=>{
 const x={...b,personId:'p',observerId:'o',historicalFactRef:'f',interpretationRef:'i',carrierRef:'c',form:'myth'};
 const r=m.evaluatePersonSymbolization(x);assert.equal(r.preserveHistoricalFacts,true);assert.equal(r.automaticUniversalRecognition,false);assert.throws(()=>m.evaluatePersonSymbolization({...x,interpretationRef:'f'}));
 assert.equal(m.evaluatePersonSymbolization({...x,conditions:[{id:'external',met:false}]}).hazard,0);
});
test('reassessment retains signed distinct observer profiles and original facts',()=>{
 const x={...b,personId:'p',historicalFactRef:'f',discoveredEvidenceRef:'e',assessments:[{observerId:'a',interpretationRef:'a1',before:Array(8).fill(0),after:Array(8).fill(-1)},{observerId:'b',interpretationRef:'b1',before:Array(8).fill(0),after:Array(8).fill(1)}]};
 const before=JSON.stringify(x),r=m.evaluateHistoricalPersonReassessment(x);assert.equal(r.assessments[0].after[0],-1);assert.equal(r.assessments[1].after[0],1);assert.equal(r.automaticConsensus,false);assert.equal(r.preserveHistoricalFacts,true);assert.equal(JSON.stringify(x),before);
 assert.throws(()=>m.evaluateHistoricalPersonReassessment({...x,assessments:[x.assessments[0],x.assessments[0]]}));
});
