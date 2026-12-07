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
