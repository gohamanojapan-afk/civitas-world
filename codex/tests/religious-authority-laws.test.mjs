import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/religious-authority-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
const weights=[1,0,0,0,0,0,0,0];
test('hegemony assessment separates population, capacity and authority',()=>{
 const c=(religionId,population,a)=>({religionId,population,capacityAxes:[.5,1,1,1],authorityAxes:Array(8).fill(a)});
 const x={...b,regionId:'r',populationRef:'p',coefficientRef:'c',candidates:[c('a',100,.2),c('b',20,.8)],capacityExponents:[1,1,1,1],authorityWeights:weights};
 const r=m.evaluateReligiousHegemony(x);assert.equal(r.candidates[0].capacity,.5);assert.equal(r.candidates[1].authority,.8);assert.equal(r.selectedReligionId,null);assert.equal(r.automaticStateReligion,false);
 assert.throws(()=>m.evaluateReligiousHegemony({...x,candidates:[x.candidates[0],x.candidates[0]]}));
});
test('international organization respects local permissions',()=>{
 const x={...b,organizationId:'o',religionId:'r',activityRef:'a',jurisdictions:[{stateId:'a',activityPermitted:true},{stateId:'b',activityPermitted:false}]};
 assert.equal(m.evaluateInternationalReligiousOrganization(x).hazard,0);
 assert.equal(m.evaluateInternationalReligiousOrganization({...x,jurisdictions:[x.jurisdictions[0],{stateId:'b',activityPermitted:true}]}).eligible,true);
});
test('clergy appointment reuses office decision',()=>{
 const x={...b,religionId:'r',clergyInstitutionRef:'c',appointingActorId:'a',candidateId:'b',officeId:'o',institutionRef:'i',recognitionRef:'r',method:'religious-recognition',approved:true};
 const r=m.evaluateClergyAppointment(x);assert.equal(r.lawId,'WL-SM10-OFFICE-APPOINTMENT');assert.equal(r.automaticReligiousAuthority,false);assert.equal(m.evaluateClergyAppointment({...x,approved:false}).hazard,0);
});
test('competing leaders may exceed incumbent without schism',()=>{
 const r=m.evaluateReligiousAuthorityCompetition({...b,religionId:'r',incumbentId:'a',challengerId:'b',recognitionRef:'r',coefficientRef:'c',incumbentAxes:Array(8).fill(.3),challengerAxes:Array(8).fill(.8),weights});
 assert.equal(r.challengerExceeds,true);assert.equal(r.automaticSchism,false);assert.equal(r.automaticReplacement,false);
});
test('religious recognition independent of conversion',()=>{
 const x={...b,recognizerId:'a',authorityHolderId:'b',religionId:'r',decisionRef:'d',recognizerType:'person',approved:true};
 assert.equal(m.evaluateReligiousRecognition(x).automaticConversion,false);assert.equal(m.evaluateReligiousRecognition({...x,approved:false}).hazard,0);
});
