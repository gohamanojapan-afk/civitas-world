import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/independence-laws.mjs';
const base={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('movement emergence uses ME hazard without establishing a state',()=>{
 const x={...base,parentStateId:'p',regionId:'r',movementAssessmentRef:'m',coefficientRef:'c',baseHazardPerYear:.4,drivers:[0,0,0,0,0,0],weights:[1,1,1,1,1,1]};
 const r=m.evaluateIndependenceMovement(x);assert.equal(r.hazard,.2);assert.equal(r.lawId,'WL-SM-11-INDEPENDENCE-MOVEMENT');assert.equal(r.automaticIndependence,false);assert.deepEqual(r.effects,['propose-independence-movement']);assert.equal(r.committed,false);
 assert.equal(m.evaluateIndependenceMovement({...x,conditions:[{id:'external',met:false}]}).hazard,0);
});
test('independence establishment has separate explicit gates',()=>{
 const x={...base,parentStateId:'p',candidateStateId:'c',movementId:'m',supportAssessmentRef:'s',viabilityAssessmentRef:'v',decisionRef:'d',movementExists:true,establishmentConditionsMet:true,decisionAccepted:true};
 assert.equal(m.evaluateIndependenceEstablishment(x).eligible,true);
 for(const k of ['movementExists','establishmentConditionsMet','decisionAccepted'])assert.equal(m.evaluateIndependenceEstablishment({...x,[k]:false}).hazard,0);
 assert.equal(m.evaluateIndependenceEstablishment(x).automaticRecognition,false);
 assert.throws(()=>m.evaluateIndependenceEstablishment({...x,candidateStateId:'p'}));
});
test('deescalation is possible without compulsory dissolution',()=>assert.equal(m.evaluateMovementDeescalation({...base,movementId:'m',autonomyAssessmentRef:'a',negotiationRef:'n',decisionRef:'d'}).automaticDissolution,false));
test('central responses are independent alternatives',()=>{const x={...base,stateId:'p',movementId:'m',responseAssessmentRef:'a',decisionRef:'d'};for(const response of ['autonomy','fiscal-reform','vote','negotiation','coercive-rule'])assert.equal(m.evaluateCentralResponse({...x,response}).automaticOutcome,false)});
test('boundary review separates historical, effective and resident evidence',()=>{const x={...base,candidateStateId:'c',historicalBoundaryRef:'h',effectiveControlRef:'e',residentPreferenceRef:'r',negotiationRef:'n',rightsAssessmentRef:'a'};assert.equal(m.evaluateBoundaryReview(x).automaticBoundaryChange,false);assert.throws(()=>m.evaluateBoundaryReview({...x,residentPreferenceRef:''}))});
