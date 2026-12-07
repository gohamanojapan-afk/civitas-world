import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/dynasty-exile-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('exile retains only movable resources and preserves dynasty identity',()=>{
 const x={...b,dynastyId:'d',originId:'a',destinationId:'b',decisionRef:'q',resourceLedgerRef:'l',cause:'revolution',resources:[{resourceId:'p',kind:'palace',stock:100,retention:1,movable:false},{resourceId:'a',kind:'asset',stock:20,retention:.5,movable:true}]};
 const r=m.evaluateDynastyExile(x);assert.deepEqual(r.resources.map(a=>a.retained),[0,10]);assert.equal(r.preserveDynastyId,true);assert.equal(r.automaticGovernmentFormation,false);assert.equal(r.committed,false);
 assert.throws(()=>m.evaluateDynastyExile({...x,resources:[{...x.resources[0],movable:true}]}));
 assert.equal(m.evaluateDynastyExile({...x,conditions:[{id:'external',met:false}]}).hazard,0);
});
test('destination scores do not select a destination',()=>{
 const r=m.evaluateExileDestination({...b,dynastyId:'d',assessmentRef:'a',coefficientRef:'c',weights:[1,0,0,0,0,0,0,0],candidates:[{destinationId:'a',values:Array(8).fill(.5)},{destinationId:'b',values:Array(8).fill(1)}]});
 assert.deepEqual(r.candidates.map(c=>c.score),[.5,1]);assert.equal(r.selectedDestinationId,null);
});
test('government is distinct from dynasty and needs approval',()=>{
 const x={...b,dynastyId:'d',governmentId:'g',hostId:'h',institutionRef:'i',recognitionRef:'r',approved:true};
 assert.equal(m.evaluateExileGovernment(x).automaticStateRecognition,false);assert.equal(m.evaluateExileGovernment({...x,approved:false}).hazard,0);assert.throws(()=>m.evaluateExileGovernment({...x,governmentId:'d'}));
});
test('support does not imply autonomy or compliance',()=>{
 const r=m.evaluateExileSupport({...b,dynastyId:'d',supporterId:'s',supportAssessmentRef:'a',autonomyAssessmentRef:'u',support:Array(5).fill(1),autonomy:0});
 assert.equal(r.profile.autonomy,0);assert.equal(r.automaticCompliance,false);assert.equal(r.automaticTransfer,false);
});
