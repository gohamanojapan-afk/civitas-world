import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/diplomacy-evolution-laws.mjs';
const base={conditions:[{id:'evidence',met:true}],hazardPerYear:.4};
const cases=[
 ['evaluateMemoryReactivation',{historicalEventRef:'h',reinterpretationRef:'r',memoryAssessmentRef:'m'},'preserveHistoricalFact',true],
 ['evaluateIdeologicalCooperation',{relationshipRef:'r',affinityAssessmentRef:'a',commonInterestRef:'i'},'sameIdeologyRequired',false],
 ['evaluateLegitimacyCompetition',{relationshipRef:'r',legitimacyAssessmentRef:'l',competitionAssessmentRef:'c'},'automaticConflict',false],
 ['evaluateRegimeDiplomaticChange',{regimeTransitionRef:'r',policyAssessmentRef:'p',treatyHistoryRef:'t',debtLedgerRef:'d',supplyNetworkRef:'s',historicalMemoryRef:'h'},'automaticTreatyCancellation',false],
 ['evaluateDiplomaticReversal',{relationshipRef:'r',currentStateRef:'c',proposedStateRef:'p',decisionAssessmentRef:'d'},'fixedSequence',false]
];
for(const [name,evidence,flag,value] of cases)test(name+' explicit conditions and external hazard',()=>{
 const x={...base,...evidence};const before=JSON.stringify(x);
 const r=m[name](x);assert.equal(r[flag],value);assert.equal(r.hazard,.4);assert.equal(r.committed,false);assert.equal(r.effects.length,1);assert.equal(JSON.stringify(x),before);
 const denied=m[name]({...x,conditions:[{id:'evidence',met:false}]});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);assert.equal(denied.eligible,false);
 assert.throws(()=>m[name]({...x,hazardPerYear:-1}));assert.throws(()=>m[name]({...x,[Object.keys(evidence)[0]]:''}));
});
test('regime change preserves debt and historical records',()=>{
 const r=m.evaluateRegimeDiplomaticChange({...base,...cases[3][1]});
 assert.equal(r.automaticDebtCancellation,false);assert.equal(r.preserveHistoricalRecords,true);
});

test('reactivation uses existing numerical model for independent memories',()=>{
 const x={...base,...cases[0][1],gratitude:20,grievance:80,gratitudeActivation:.5,grievanceActivation:.25};
 const r=m.assessDiplomaticMemoryChange(x);assert.deepEqual(r.prior,{gratitude:20,grievance:80});assert.deepEqual(r.proposedMemory,{gratitude:60,grievance:85});
 assert.equal(r.automaticHistoryRewrite,false);assert.equal(r.committed,false);
 assert.equal(m.assessDiplomaticMemoryChange({...x,conditions:[{id:'evidence',met:false}]}).proposedMemory,null);
 assert.throws(()=>m.assessDiplomaticMemoryChange({...x,grievanceActivation:1.1}));
});
test('reconciliation reduces present influence without erasing historical grievance',()=>{
 const x={...base,historicalEventRef:'h',relationshipRef:'r',reconciliationAssessmentRef:'a',grievance:80,reconciliation:.5};
 const r=m.assessReconciliationInfluence(x);assert.equal(r.historicalGrievance,80);assert.equal(r.proposedCurrentInfluence,40);assert.equal(r.preserveHistoricalFact,true);
 assert.equal(m.assessReconciliationInfluence({...x,conditions:[{id:'evidence',met:false}]}).proposedCurrentInfluence,null);
});
test('shared ideology permits but never compels rivalry',()=>{
 const x={...base,relationshipRef:'r',sharedIdeologyRef:'i',rivalryAssessmentRef:'a',sharedIdeology:true};
 assert.equal(m.evaluateSharedIdeologyRivalry(x).automaticConflict,false);
 const r=m.evaluateSharedIdeologyRivalry({...x,sharedIdeology:false});assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);
 assert.throws(()=>m.evaluateSharedIdeologyRivalry({...x,sharedIdeology:undefined}));
});
