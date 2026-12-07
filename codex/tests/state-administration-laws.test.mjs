import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/state-administration-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('formation calculates interval probability separately from necessary conditions',()=>{
 const x={...b,candidateStateId:'s',routeId:'r0',routeRegistryRef:'r',assessmentRef:'a',coefficientRef:'c',approvedRouteIds:Array.from({length:8},(_,i)=>'r'+i),values:Array(6).fill(.5),weights:[1,0,0,0,0,0],base:.4,sensitivity:1,threshold:.5,years:1};
 const r=m.assessStateFormation(x);assert.ok(Math.abs(r.probability-(1-Math.exp(-.2)))<1e-12);assert.equal(r.automaticRecognition,false);
 assert.equal(m.assessStateFormation({...x,conditions:[{id:'external',met:false}]}).probability,0);
 assert.throws(()=>m.assessStateFormation({...x,routeId:'unknown'}));
});
test('recognition and effective governance independent',()=>{
 const r=m.evaluateStateRecognition({...b,stateId:'s',recognizerId:'r',decisionRef:'d',established:true,effectiveGovernance:true,domesticLegitimacy:true,internationalRecognition:false});
 assert.equal(r.dimensions.established,true);assert.equal(r.dimensions.internationalRecognition,false);assert.equal(r.automaticStateCreation,false);
});
test('administrative reorganization uses capacity, demand and operating balance',()=>{
 const x={...b,stateId:'s',regionId:'r',assessmentRef:'a',coefficientRef:'c',budgetRef:'b',mode:'administrative-recovery',capacity:{personnel:10,outputPerPerson:2,technology:1,efficiency:1,resources:1},population:10,area:5,complexity:1,demandCoefficients:[1,1,1],demandExponents:[1,1],budget:{revenue:10,administration:3,security:2,services:1,debt:1}};
 const r=m.evaluateAdministrativeReorganization(x);assert.equal(r.capacity,20);assert.equal(r.demand,16);assert.equal(r.balance,3);assert.equal(r.automaticStateCollapse,false);
});
test('capital relocation compares reach and requires approval',()=>{
 const x={...b,stateId:'s',currentCapitalId:'a',candidateCapitalId:'b',decisionRef:'d',transportAssessmentRef:'t',coefficientRef:'c',currentTravelTime:10,candidateTravelTime:5,decayTime:10,approved:true};
 const r=m.evaluateCapitalRelocation(x);assert.ok(r.after>r.before);assert.equal(m.evaluateCapitalRelocation({...x,approved:false}).hazard,0);
});
