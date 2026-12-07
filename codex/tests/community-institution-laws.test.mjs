import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/community-institution-laws.mjs';
const base={conditions:[{id:'external',met:true}],hazardPerYear:.2};
const decision={...base,institutionId:'i',motionId:'m',procedureRef:'p',coefficientRef:'c',procedure:'majority',members:['a','b'],population:[1,3],economy:[1,1],privilege:[0,0],voteWeights:[0,1,0,0],influenceProfiles:[[1,0,0,0,0,0],[0,1,0,0,0,0]],influenceWeights:[1,0,0,0,0,0],procedurePassed:true};
test('joint institution keeps legal power, personnel, finance and capacity separate',()=>{
 const r=m.evaluateJointInstitution({...base,communityId:'c',institutionId:'i',institutionTypeRef:'t',legalAuthorityRef:'l',financeRef:'f',personnelRef:'p',capacityRef:'a'});assert.equal(r.automaticAuthorityTransfer,false);assert.equal(r.hazard,.2);
});
test('voting share differs from effective influence; external procedure gates proposal',()=>{
 const r=m.evaluateInstitutionDecision(decision);assert.deepEqual(r.votes,[.25,.75]);assert.deepEqual(r.influence,[1,0]);assert.equal(r.automaticImplementation,false);
 for(const procedure of ['majority','unanimity','veto','bicameral'])assert.equal(m.evaluateInstitutionDecision({...decision,procedure}).eligible,true);
 assert.equal(m.evaluateInstitutionDecision({...decision,procedurePassed:false}).hazard,0);
 assert.throws(()=>m.evaluateInstitutionDecision({...decision,members:['a','a']}));
});
test('hegemony may change without compelling compliance',()=>{
 const x={...decision,communityId:'c',priorCenterRef:'a',influenceAssessmentRef:'i',decisionRef:'d',dependencyAssessmentRef:'dep'};
 const r=m.evaluateHegemonyChange(x);assert.deepEqual(r.leadingIds,['a']);assert.equal(r.automaticPoliticalCompliance,false);
 assert.deepEqual(m.evaluateHegemonyChange({...x,influenceWeights:[0,1,0,0,0,0]}).leadingIds,['b']);
 assert.equal(m.evaluateHegemonyChange({...x,influenceProfiles:[Array(6).fill(0),Array(6).fill(0)]}).hazard,0);
});
test('withdrawal retains obligations',()=>{const r=m.evaluateHegemonyWithdrawal({...base,communityId:'c',memberId:'a',burdenAssessmentRef:'b',withdrawalDecisionRef:'d',obligationsRef:'o'});assert.equal(r.automaticDebtCancellation,false);assert.equal(r.committed,false)});
test('currency and fiscal institutions are independent dimensions',()=>{
 const r=m.evaluateCurrencyIntegration({...base,communityId:'c',currencyProposalRef:'p',centralBankRef:'b',fiscalIntegrationRef:'f',costAssessmentRef:'a',commonCurrency:true,centralBank:true,fiscalIntegration:false});assert.deepEqual(r.dimensions,{commonCurrency:true,centralBank:true,fiscalIntegration:false});assert.equal(r.automaticPoliticalIntegration,false);
});
