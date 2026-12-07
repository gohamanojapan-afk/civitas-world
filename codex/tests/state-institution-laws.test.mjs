import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/state-institution-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('institution transplantation is adaptive and approved',()=>{
 const x={...b,stateId:'s',institutionId:'i',socialAssessmentRef:'a',institutionDecisionRef:'d',localAdaptationRef:'l',mode:'transplant',sourceInstitutionId:'old',approved:true};
 assert.equal(m.evaluateInstitutionDevelopment(x).automaticInstitutionReplication,false);
 assert.equal(m.evaluateInstitutionDevelopment({...x,approved:false}).hazard,0);
 assert.throws(()=>m.evaluateInstitutionDevelopment({...x,sourceInstitutionId:'i'}));
});
test('institution change and mobilization use existing SM08 laws',()=>{
 const x={...b,stateId:'s',priorInstitutionId:'a',candidateInstitutionId:'b',institutionRef:'i',decisionRef:'d',powers:[1,1],approved:true,route:'reform'};
 assert.equal(m.evaluateInstitutionChange(x).lawId,'WL-SM08-REGIME-TRANSITION');
 assert.equal(m.evaluateGovernanceMobilization({...b,movementId:'m',stateId:'s',actorId:'a',grievanceRef:'g',coefficientRef:'c',values:[.5,1,1,1],exponents:[1,1,1,1]}).mobilization,.5);
});
test('authority recognition reuses SM10 and preserves independent influence',()=>{
 const x={...b,recognizerId:'a',authorityHolderId:'b',recognitionDecisionRef:'d',authorityAssessmentRef:'a',capacity:Array(6).fill(1),recognition:Array(6).fill(1),influence:Array(6).fill(0),approved:true};
 const r=m.evaluateGovernanceAuthorityRecognition(x);assert.equal(r.lawId,'WL-SM10-AUTHORITY-RECOGNITION');assert.equal(r.layers.influence[0],0);
});
test('policy feasibility is limited by resources independently of utility',()=>{
 const x={...b,stateId:'s',policyId:'p',decisionRef:'d',budgetRef:'b',coefficientRef:'c',benefits:[4],weights:[1],cost:1,risk:1,budgetFulfillment:1,personnelFulfillment:.5,materialFulfillment:1,administrationFulfillment:.8,approved:true};
 const r=m.evaluatePolicySelection(x);assert.equal(r.utility,2);assert.equal(r.implementation,.5);assert.equal(r.automaticImplementation,false);assert.equal(m.evaluatePolicySelection({...x,approved:false}).hazard,0);
});
test('local governance can survive loss of central reach',()=>{
 const r=m.evaluateLocalGovernance({...b,stateId:'s',regionId:'r',tileId:'t',localActorId:'a',assessmentRef:'a',centralReach:0,localReach:.8,values:Array(6).fill(.5)});
 assert.equal(r.reach,.8);assert.equal(r.automaticTerritorialChange,false);
});
test('government change and revival retain state ID and liabilities',()=>{
 const x={...b,stateId:'s',historyRef:'h',institutionRef:'i',decisionRef:'d',financialLedgerRef:'f',legitimacy:Array(8).fill(.5),weights:[1,0,0,0,0,0,0,0],approved:true};
 for(const mode of ['revival','recovery','government-change','legitimacy-succession']){const r=m.evaluateStateContinuity({...x,mode});assert.equal(r.preserveStateId,true);assert.equal(r.automaticDebtCancellation,false);assert.equal(r.score,.5);}
});
test('function loss alone does not trigger state collapse',()=>{
 const x={...b,stateId:'s',assessmentRef:'a',lineageRef:'l',centralAuthorityLost:false,collapseAssessmentMet:true,functions:{administration:false,finance:true,security:true,judiciary:true}};
 assert.equal(m.evaluateStateCollapseReview(x).hazard,0);assert.equal(m.evaluateStateCollapseReview({...x,centralAuthorityLost:true}).eligible,true);
});
test('reintegration uses shared SM11 law',()=>{
 const x={...b,routeRef:'r',historicalAffinityRef:'h',currentSupportRef:'s',institutionalDecisionRef:'d',lineageRef:'l',fiscalAssessmentRef:'f',predecessorIds:['a','b'],historicalStateId:'old',resultId:'old',mode:'restore',regimeMode:'new',accepted:true,institutionalConditionsMet:true,costs:[1,2,3,4,5]};
 assert.equal(m.evaluateStateReintegration(x).lawId,'WL-SM11-REUNIFICATION-REVIEW');
});
