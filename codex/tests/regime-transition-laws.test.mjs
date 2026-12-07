import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/regime-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('movement mobilization is separate from regime change',()=>{
 const r=m.evaluatePoliticalMovement({...b,movementId:'m',stateId:'s',actorId:'a',grievanceRef:'g',coefficientRef:'c',values:[.5,1,1,1],exponents:[1,1,1,1]});
 assert.equal(r.mobilization,.5);assert.equal(r.automaticRegimeChange,false);
});
test('negotiation requires agreement, not simply positive utility',()=>{
 const x={...b,stateId:'s',movementId:'m',agreementRef:'a',rightsRef:'r',benefit:4,cost:1,opposition:1,approved:true};
 assert.equal(m.evaluatePoliticalNegotiation(x).utility,2);assert.equal(m.evaluatePoliticalNegotiation({...x,approved:false}).hazard,0);
});
test('institution changes preserve state identity and permit reversible routes',()=>{
 const x={...b,stateId:'s',priorInstitutionId:'a',candidateInstitutionId:'b',institutionRef:'i',decisionRef:'d',powers:[1,1],approved:true};
 for(const route of ['reform','elite-change','revolution-aftermath','democratization','communal-property','centralized-control','imperial-transition']){
 const r=m.evaluateRegimeTransition({...x,route});assert.equal(r.concentration,.5);assert.equal(r.preserveStateId,true);assert.equal(r.automaticCivilWar,false);assert.equal(r.fixedHistoricalSequence,false);
 }
 assert.equal(m.evaluateRegimeTransition({...x,route:'reform',approved:false}).hazard,0);
});
test('monarchy restoration shares dynasty law rather than duplicate hazard',()=>{
 const r=m.evaluateMonarchyRestoration({...b,dynastyId:'d',stateId:'s',legitimacyRef:'l',institutionRef:'i',decisionRef:'d',coefficientRef:'c',values:Array(6).fill(.5),weights:[1,0,0,0,0,0],approved:true});
 assert.equal(r.lawId,'WL-SM-10-DYNASTY-RESTORATION');assert.equal(r.automaticRegimeRestoration,false);
});
test('civil conflict requires separate conditions',()=>{
 const x={...b,stateId:'s',politicalCrisisRef:'p',conflictAssessmentRef:'c',conflictConditionsMet:false,factors:{diplomaticCrisis:1,politicalDemand:1,negotiationFailure:1,warCost:1,domesticSupport:1,leaderJudgment:1}};
 assert.equal(m.evaluatePoliticalCivilConflict(x).hazard,0);assert.equal(m.evaluatePoliticalCivilConflict({...x,conflictConditionsMet:true}).lawId,'WL-SM-13-WAR');
});
test('political aftermath retains history without compulsory collapse',()=>{
 const r=m.evaluatePoliticalAftermath({...b,stateId:'s',movementId:'m',historyRef:'h',assessmentRef:'a',mode:'reconciliation'});
 assert.equal(r.preserveHistory,true);assert.equal(r.automaticStateCollapse,false);
});
