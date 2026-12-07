import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/authority-restoration-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('occupation does not extinguish civilization lineage or authority automatically',()=>{
 const r=m.evaluateCivilizationOccupation({...b,civilizationId:'c',cityId:'o',occupationRef:'a',lineageRef:'l',authorityInstitutionRef:'i',occupied:true});
 assert.equal(r.preserveLineage,true);assert.equal(r.automaticAuthorityExtinction,false);
});
test('relocation requires three distinct ended failures and approval',()=>{
 const x={...b,originCityId:'o',hostCityId:'h',institutionId:'i',hostDecisionRef:'d',resourceAssessmentRef:'s',movementId:'m',civilizationId:'c',reviewRef:'r',authorityRef:'a',relocationRef:'rel',reconstructionRef:'rec',approved:true};
 const failure=warId=>({warId,movementId:'m',civilizationId:'c',status:'ended',outcome:'failure'});
 assert.equal(m.evaluateAuthorityRelocation({...x,records:[failure('1'),failure('1'),failure('2')]}).hazard,0);
 const records=['1','2','3'].map(failure);
 assert.equal(m.evaluateAuthorityRelocation({...x,records}).eligible,true);
 assert.equal(m.evaluateAuthorityRelocation({...x,records,approved:false}).hazard,0);
});
test('rival authority recognition stays domain specific',()=>{
 const r=m.evaluateRivalAuthority({...b,originalInstitutionId:'o',relocatedInstitutionId:'r',recognitionAssessmentRef:'a',originalRecognition:[1,0,0,0,0,0],relocatedRecognition:[0,1,0,0,0,0]});
 assert.deepEqual(r.recognition.slice(0,2),[{old:1,exile:0},{old:0,exile:1}]);assert.equal(r.automaticExclusiveSuccessor,false);
});
test('reconciliation preserves both histories',()=>{
 const x={...b,originalInstitutionId:'o',relocatedInstitutionId:'r',agreementRef:'a',decisionRef:'d',route:'role-sharing',approved:true};
 assert.equal(m.evaluateAuthorityReconciliation(x).preserveBothHistories,true);assert.equal(m.evaluateAuthorityReconciliation({...x,approved:false}).hazard,0);
});
test('restoration score does not automatically restore old regime',()=>{
 const x={...b,dynastyId:'d',stateId:'s',legitimacyRef:'l',institutionRef:'i',decisionRef:'a',coefficientRef:'c',values:Array(6).fill(.5),weights:[1,0,0,0,0,0],approved:true};
 const r=m.evaluateDynastyRestoration(x);assert.equal(r.score,.5);assert.equal(r.automaticOldRegimeRestoration,false);assert.equal(m.evaluateDynastyRestoration({...x,approved:false}).hazard,0);
});
