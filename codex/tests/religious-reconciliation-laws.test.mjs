import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/religious-reconciliation-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('fusion requires distinct doctrine, community and identity without automatic conversion',()=>{
 const x={...b,firstReligionId:'a',secondReligionId:'b',candidateReligionId:'c',contactAssessmentRef:'r',identityAssessmentRef:'i',populationRef:'p',doctrine:Array(12).fill(50),distinctDoctrine:true,communityExists:true,selfIdentified:true};
 const r=m.evaluateReligiousFusion(x);assert.equal(r.preserveParentReligions,true);assert.equal(r.automaticAffiliationChange,false);
 for(const k of ['distinctDoctrine','communityExists','selfIdentified'])assert.equal(m.evaluateReligiousFusion({...x,[k]:false}).hazard,0);
});
test('reconciliation score uses doctrine distance and does not merge religions',()=>{
 const x={...b,firstReligionId:'a',secondReligionId:'b',agreementAssessmentRef:'g',coefficientRef:'c',firstDoctrine:Array(12).fill(0),secondDoctrine:Array(12).fill(50),doctrineWeights:[1,...Array(11).fill(0)],grievance:0,threat:0,trust:1,compromise:1,weights:[1,0,0,0,0]};
 const r=m.evaluateReligiousReconciliation(x);assert.equal(r.distance,.5);assert.equal(r.score,.5);assert.equal(r.automaticMerger,false);
});
test('reunification permits partial integration, not automatic complete merger',()=>{
 const x={...b,firstReligionId:'a',secondReligionId:'b',doctrineAgreementRef:'d',organizationAgreementRef:'o',authorityAgreementRef:'a',decisionRef:'q',doctrineIntegrated:true,organizationIntegrated:false,authorityIntegrated:false,approved:true};
 const r=m.evaluateReligiousReunification(x);assert.deepEqual(r.dimensions,{doctrine:true,organization:false,authority:false});assert.equal(r.automaticCompleteMerger,false);assert.equal(r.preserveBothHistories,true);
 assert.equal(m.evaluateReligiousReunification({...x,doctrineIntegrated:false}).hazard,0);
 assert.equal(m.evaluateReligiousReunification({...x,approved:false}).hazard,0);
});
