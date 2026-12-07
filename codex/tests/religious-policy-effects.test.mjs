import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/religious-policy-effects.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('refugee transfer conserves population and affiliation',()=>{
 const x={...b,groupId:'g',religionId:'r',originId:'a',destinationId:'b',populationLedgerRef:'p',displacementAssessmentRef:'d',originPopulation:80,destinationPopulation:20,moved:30,displacementConfirmed:true};
 const r=m.evaluateReligiousRefugeeTransfer(x);assert.deepEqual(r.proposedPopulation,{origin:50,destination:50});assert.equal(r.automaticConversion,false);assert.equal(r.globalPopulationDelta,0);
 assert.equal(m.evaluateReligiousRefugeeTransfer({...x,moved:0}).hazard,0);assert.equal(m.evaluateReligiousRefugeeTransfer({...x,displacementConfirmed:false}).proposedPopulation,null);
 assert.throws(()=>m.evaluateReligiousRefugeeTransfer({...x,moved:81}));assert.throws(()=>m.evaluateReligiousRefugeeTransfer({...x,destinationId:'a'}));
});
test('state designation and institutional separation do not determine personal faith',()=>{
 const x={...b,stateId:'s',policyRef:'p',assessmentRef:'a',legal:Array(6).fill(1),effective:Array(6).fill(0),stateReligionId:'r',individualFaithRef:'f',institutionalSeparation:true};
 const r=m.evaluateReligiousStatePolicy(x);assert.equal(r.automaticPersonalFaithChange,false);assert.equal(r.stateReligionId,'r');assert.equal(m.evaluateReligiousStatePolicy({...x,stateReligionId:null}).stateReligionId,null);
});
test('persecution may have distinct noncompulsory outcomes',()=>{
 const x={...b,groupId:'g',religionId:'r',historicalEventRef:'h',rightsAssessmentRef:'a',assessedOutcomes:['concealment','backlash'],confirmed:true};
 const r=m.evaluatePersecutionConsequences(x);assert.equal(r.automaticDisplacement,false);assert.equal(r.automaticConversion,false);assert.equal(r.preserveHistoricalRecord,true);assert.equal(m.evaluatePersecutionConsequences({...x,confirmed:false}).hazard,0);
});
