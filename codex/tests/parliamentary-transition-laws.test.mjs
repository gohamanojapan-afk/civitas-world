import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/parliamentary-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('representative chambers remain independent with exact seats',()=>{
 const x={...b,stateId:'s',institutionId:'i',institutionRef:'l',representationRef:'r',chambers:[{chamberId:'a',basis:'population',representatives:[{representativeId:'a',seats:10}]},{chamberId:'b',basis:'estate',representatives:[{representativeId:'b',seats:2}]}]};
 const r=m.evaluateRepresentativeInstitution(x);assert.deepEqual(r.chambers.map(c=>c.totalSeats),[10,2]);assert.equal(r.automaticPoliticalEquality,false);assert.throws(()=>m.evaluateRepresentativeInstitution({...x,chambers:[x.chambers[0],x.chambers[0]]}));
});
test('chamber-specific thresholds and ties determine legislative eligibility',()=>{
 const x={...b,institutionId:'i',motionId:'m',policyAssessmentRef:'p',negotiationRef:'n',chambers:[{chamberId:'a',seats:[30,20],supporters:[0],threshold:.5,inclusive:false},{chamberId:'b',seats:[10,10],supporters:[0],threshold:.5,inclusive:false}]};
 const r=m.evaluateParliamentaryAgreement(x);assert.equal(r.chambers[0].passed,true);assert.equal(r.chambers[1].passed,false);assert.equal(r.hazard,0);
 assert.equal(m.evaluateParliamentaryAgreement({...x,chambers:[x.chambers[0],{...x.chambers[1],inclusive:true}]}).eligible,true);
});
test('minority government requires institutional permission and approval',()=>{
 const x={...b,stateId:'s',governmentId:'g',institutionRef:'i',headOfStateDecisionRef:'h',supportAgreementRef:'a',seats:[20,80],supporters:[0],minorityPermitted:true,approved:true};
 assert.equal(m.evaluateGovernmentFormation(x).eligible,true);assert.equal(m.evaluateGovernmentFormation({...x,minorityPermitted:false}).hazard,0);assert.equal(m.evaluateGovernmentFormation({...x,approved:false}).hazard,0);
});
test('election rejection does not automatically invalidate election or cause conflict',()=>{
 const r=m.evaluateElectionAcceptance({...b,electionId:'e',actorId:'a',procedureRef:'p',trustAssessmentRef:'t',interestAssessmentRef:'i',decisionRef:'d',accepted:false});
 assert.equal(r.accepted,false);assert.equal(r.automaticInvalidation,false);assert.equal(r.automaticConflict,false);
});
