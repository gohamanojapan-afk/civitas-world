import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/succession-review-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('succession scores do not select a successor or compel conflict',()=>{
 const x={...b,officeId:'o',institutionRef:'i',coefficientRef:'c',candidates:[{personId:'a',legallyEligible:true,values:Array(8).fill(.5)},{personId:'b',legallyEligible:false,values:Array(8).fill(1)}],weights:[1,0,0,0,0,0,0,0],baseHazardPerYear:.4,drivers:Array(5).fill(0),coefficients:Array(5).fill(1)};
 const r=m.evaluateSuccessionCrisis(x);assert.equal(r.hazard,.2);assert.deepEqual(r.candidates.map(c=>c.score),[.5,1]);assert.equal(r.candidates[1].legallyEligible,false);assert.equal(r.selectedSuccessorId,null);assert.equal(r.automaticConflict,false);
 assert.equal(m.evaluateSuccessionCrisis({...x,conditions:[{id:'external',met:false}]}).hazard,0);
 assert.throws(()=>m.evaluateSuccessionCrisis({...x,candidates:[x.candidates[0],x.candidates[0]]}));
});
test('negotiated succession alternatives require acceptance',()=>{
 const x={...b,crisisId:'c',decisionRef:'d',accepted:true};
 for(const route of ['abdication','joint-rule','marriage','arbitration'])assert.equal(m.evaluateSuccessionNegotiation({...x,route}).automaticSuccession,false);
 const r=m.evaluateSuccessionNegotiation({...x,route:'arbitration',accepted:false});assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);
});

test('succession war reuses existing war law and requires separate crisis evidence',()=>{
 const x={...b,crisisId:'c',decisionRef:'d',crisisExists:true,factors:{diplomaticCrisis:1,politicalDemand:1,negotiationFailure:1,warCost:1,domesticSupport:1,leaderJudgment:1}};
 const r=m.evaluateSuccessionWar(x);assert.equal(r.lawId,'WL-SM-13-WAR');assert.equal(r.automaticConflict,false);assert.equal(r.committed,false);
 assert.equal(m.evaluateSuccessionWar({...x,crisisExists:false}).hazard,0);
});
test('capital damage requires confirmed evidence, not merely war',()=>{
 const x={...b,warId:'w',capitalId:'c',damageAssessmentRef:'d',administrativeAssessmentRef:'a',economicAssessmentRef:'e',damageConfirmed:true};
 assert.equal(m.evaluateCapitalDamageReferral(x).automaticAssetDestruction,false);
 const r=m.evaluateCapitalDamageReferral({...x,damageConfirmed:false});assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);
});
