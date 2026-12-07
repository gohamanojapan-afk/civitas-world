import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/divided-state-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('external division does not presume resident consent or transfer',()=>{
 const x={...b,stateId:'s',externalDecisionRef:'d',historicalBoundaryRef:'h',residentPreferenceRef:'p',rightsAssessmentRef:'r',origin:'international-treaty',successorIds:['a','b'],residentConsent:false};
 const r=m.evaluateExternalDivision(x);assert.equal(r.eligible,true);assert.equal(r.residentConsent,false);assert.equal(r.automaticPopulationTransfer,false);assert.equal(r.committed,false);
 assert.throws(()=>m.evaluateExternalDivision({...x,successorIds:['a','a']}));
});
test('divided-state diplomacy permits different relations independently of reunification',()=>{
 const x={...b,firstStateId:'a',secondStateId:'b',historicalStateRef:'h',relationshipAssessmentRef:'r',decisionRef:'d'};
 for(const relationship of ['cold-war','exchange','mutual-recognition','community'])assert.equal(m.evaluateDividedStateDiplomacy({...x,relationship}).automaticReunification,false);
 assert.throws(()=>m.evaluateDividedStateDiplomacy({...x,secondStateId:'a',relationship:'exchange'}));
});
test('support disruption uses ME supply assessment but does not prescribe collapse',()=>{
 const x={...b,supporterId:'a',recipientId:'b',supportHistoryRef:'h',collapseAssessmentRef:'c',economicAssessmentRef:'e',politicalAssessmentRef:'p',domestic:[0,1],trade:0,aidBefore:1,aidAfter:0,supporterCollapsed:true};
 const r=m.evaluateSupportDiscontinuity(x);assert.equal(r.before.bottleneck,1);assert.equal(r.after.bottleneck,0);assert.equal(r.automaticRegimeChange,false);assert.equal(r.automaticEconomicCollapse,false);
 assert.equal(m.evaluateSupportDiscontinuity({...x,supporterCollapsed:false}).hazard,0);
});
test('redivision review preserves lineage and never compels historical cycles',()=>{
 const x={...b,stateId:'s',reunificationHistoryRef:'h',institutionalAssessmentRef:'i',decisionRef:'d',stabilityAxes:Array(7).fill(0),weights:Array(7).fill(1),previouslyReunified:true};
 const r=m.evaluateReDivision(x);assert.equal(r.stability,.5);assert.equal(r.preserveHistoricalLineage,true);assert.equal(r.fixedHistoricalCycle,false);assert.equal(r.automaticDivision,false);
 assert.equal(m.evaluateReDivision({...x,previouslyReunified:false}).hazard,0);
});

test('divided-state support reuses diplomatic gate and respects recipient decisions',()=>{
 const x={...b,historicalStateRef:'h',divisionHistoryRef:'div',divisionHistoryConfirmed:true,channel:'fiscal',supporterId:'a',recipientId:'b',supporterPurposeRef:'p1',recipientPurposeRef:'p2',supportAssessmentRef:'s',recipientDecisionRef:'d',requestRef:'q',capabilityAssessmentRef:'c',dependencyAssessmentRef:'dep',autonomyAssessmentRef:'aut',recipientConsents:true};
 const r=m.evaluateDividedStateSupport(x);assert.equal(r.lawId,'WL-SM-12-FOREIGN-SUPPORT-REVIEW');assert.equal(r.hazard,.2);assert.equal(r.automaticTransfer,false);assert.equal(r.automaticReunification,false);assert.equal(r.committed,false);
 for(const y of [{divisionHistoryConfirmed:false},{recipientConsents:false}]){const denied=m.evaluateDividedStateSupport({...x,...y});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);}
});
