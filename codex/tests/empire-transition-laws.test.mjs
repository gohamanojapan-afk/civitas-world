import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/empire-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('empire reform uses existing load calculation without automatic reform',()=>{
 const x={...b,empireId:'e',administrativeAssessmentRef:'a',institutionalDecisionRef:'d',reform:'autonomy',population:[10],complexity:[2],distance:[3],capacity:20};
 const r=m.evaluateEmpireReform(x);assert.deepEqual(r.load,{demand:60,ratio:3});assert.equal(r.automaticReform,false);assert.equal(r.committed,false);
 assert.equal(m.evaluateEmpireReform({...x,capacity:0}).load.ratio,null);
});
test('voluntary contraction preserves obligations and history',()=>{const x={...b,empireId:'e',territoryId:'t',decisionRef:'d',rightsAssessmentRef:'r',obligationsRef:'o',accepted:true};const r=m.evaluateEmpireContraction(x);assert.equal(r.preserveHistory,true);assert.equal(r.automaticDebtCancellation,false);assert.equal(m.evaluateEmpireContraction({...x,accepted:false}).hazard,0)});
test('province proposal preserves historical identity',()=>{const x={...b,stateId:'s',empireId:'e',cultureRef:'c',dynastyRef:'d',historyRef:'h',localInstitutionRef:'i',accepted:true};assert.equal(m.evaluateProvinceTransition(x).identity.stateId,'s');assert.equal(m.evaluateProvinceTransition({...x,accepted:false}).eligible,false)});
test('world unification never terminates history',()=>{const x={...b,candidateId:'w',coverageAssessmentRef:'c',institutionalAssessmentRef:'i',decisionRef:'d',form:'federation',worldCoverage:true};const r=m.evaluateWorldUnification(x);assert.equal(r.historyContinues,true);assert.equal(r.furtherDivisionPossible,true);assert.equal(m.evaluateWorldUnification({...x,worldCoverage:false}).hazard,0)});
test('reunification identity and regime are independent and costs use ME',()=>{
 const x={...b,routeRef:'r',historicalAffinityRef:'h',currentSupportRef:'s',institutionalDecisionRef:'d',lineageRef:'l',fiscalAssessmentRef:'f',predecessorIds:['a','b'],historicalStateId:'old',resultId:'old',mode:'restore',regimeMode:'new',accepted:true,institutionalConditionsMet:true,costs:[1,2,3,4,5]};
 const r=m.evaluateReunification(x);assert.equal(r.cost,15);assert.equal(r.identity.resultId,'old');assert.equal(r.regimeMode,'new');assert.equal(r.automaticRegimeRestoration,false);assert.equal(r.furtherDivisionPossible,true);
 assert.equal(m.evaluateReunification({...x,institutionalConditionsMet:false}).hazard,0);assert.throws(()=>m.evaluateReunification({...x,costs:[1,2]}));
});

test('province nested proposal cannot bypass parent eligibility',()=>{
 const x={...b,stateId:'s',empireId:'e',cultureRef:'c',dynastyRef:'d',historyRef:'h',localInstitutionRef:'i',accepted:true,conditions:[{id:'external',met:false}]};
 const r=m.evaluateProvinceTransition(x);assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);assert.deepEqual(r.identity.effects,[]);
});
test('reunification nested identity respects institutional and external gates',()=>{
 const x={...b,routeRef:'r',historicalAffinityRef:'h',currentSupportRef:'s',institutionalDecisionRef:'d',lineageRef:'l',fiscalAssessmentRef:'f',predecessorIds:['a','b'],historicalStateId:'old',resultId:'old',mode:'restore',regimeMode:'new',accepted:true,institutionalConditionsMet:true,costs:[1,2,3,4,5]};
 for(const y of [{institutionalConditionsMet:false},{conditions:[{id:'external',met:false}]},{accepted:false}]){
 const r=m.evaluateReunification({...x,...y});assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);assert.deepEqual(r.identity.effects,[]);
 }
 assert.equal(m.evaluateReunification(x).identity.effects.length,1);
});

test('empire formation uses overlapping attributes without automatic classification',()=>{
 const x={...b,candidateId:'e',formationRouteRef:'r',institutionalAssessmentRef:'i',decisionRef:'d',coefficientRef:'c',route:'dynasty',attributes:[1,.5,0,0,0,0,0,0],weights:[.5,.5,0,0,0,0,0,0],formationConditionsMet:true};
 const r=m.evaluateEmpireFormation(x);assert.equal(r.score,.75);assert.deepEqual(r.attributes,x.attributes);assert.equal(r.automaticClassification,false);assert.equal(r.automaticTerritorialMerger,false);
 assert.equal(m.evaluateEmpireFormation({...x,formationConditionsMet:false}).hazard,0);
 assert.throws(()=>m.evaluateEmpireFormation({...x,attributes:[1]}));
});
