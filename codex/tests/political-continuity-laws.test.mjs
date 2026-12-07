import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/political-continuity-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('coalition dissolution preserves constituent parties',()=>{
 const x={...b,coalitionId:'c',policyAssessmentRef:'p',trustAssessmentRef:'t',powerAllocationRef:'a',decisionRef:'d',approved:true};
 assert.equal(m.evaluateCoalitionDissolution(x).automaticPartyDissolution,false);assert.equal(m.evaluateCoalitionDissolution({...x,approved:false}).hazard,0);
});
test('party revival preserves identity and history',()=>{
 const x={...b,partyId:'p',archiveRef:'a',organizationRef:'o',financialLedgerRef:'f',assessmentRef:'s',members:0,mode:'revival'};
 assert.equal(m.evaluatePartyContinuity(x).preservePartyId,true);assert.equal(m.evaluatePartyContinuity(x).preserveHistory,true);
});
test('foreign support separates organization and policy influence',()=>{
 const x={...b,partyId:'p',supporterId:'s',supportLedgerRef:'l',decisionRef:'d',organizationGain:1,policyInfluence:0,accepted:true};
 const r=m.evaluateForeignPartySupport(x);assert.deepEqual(r.profile,{organizationGain:1,policyInfluence:0});assert.equal(r.automaticCompliance,false);assert.equal(m.evaluateForeignPartySupport({...x,accepted:false}).hazard,0);
});
test('political reform may reduce unresolved pressure',()=>{
 const x={...b,movementId:'m',assessmentRef:'a',mobilization:1,reform:.5};
 assert.equal(m.evaluatePoliticalPressure(x).pressure,.5);assert.equal(m.evaluatePoliticalPressure({...x,reform:1}).pressure,0);
});
test('revolution hazard does not require two thirds support or compel civil war',()=>{
 const x={...b,stateId:'s',assessmentRef:'a',coefficientRef:'c',base:.4,sensitivity:1,revolutionUtility:1,statusQuoUtility:1,factors:{populationSupport:.1,organization:.5,effectivePower:.5,governmentLegitimacy:.5,reformPossibility:.5,socialCrisis:.5}};
 const r=m.assessRevolution(x);assert.equal(r.hazard,.2);assert.equal(r.automaticCivilWar,false);assert.equal(r.lawId,'WL-SM08-REVOLUTION');
});
test('political competition removes blocked hazards and rejects duplicates',()=>{
 const x={stateId:'s',assessmentRef:'a',years:1,candidates:[{lawId:'a',eligible:true,hazard:1},{lawId:'b',eligible:false,hazard:2}]};
 const r=m.evaluatePoliticalCompetition(x);assert.equal(r.candidates[1].hazard,0);assert.equal(r.selectedOutcome,null);assert.throws(()=>m.evaluatePoliticalCompetition({...x,candidates:[x.candidates[0],x.candidates[0]]}));
});
