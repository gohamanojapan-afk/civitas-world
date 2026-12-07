import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/urban-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
const capacity={food:100,housing:80,water:90};
test('city formation uses physical bottleneck and explicit conditions',()=>{
 const x={...b,candidateCityId:'c',locationId:'t',populationRef:'p',assessmentRef:'a',coefficientRef:'k',population:50,capacity,attraction:[1,1,1,1,0,0],weights:[1,1,1,1,1,1],conditionsMet:true};
 const r=m.evaluateCityFormation(x);assert.equal(r.capacity,80);assert.equal(r.attraction,4);assert.equal(r.automaticStateFormation,false);assert.equal(m.evaluateCityFormation({...x,population:0}).hazard,0);
});
test('urban hierarchy may decline and preserves city identity',()=>{
 const x={...b,cityId:'c',assessmentRef:'a',coefficientRef:'k',currentLevel:'large-city',candidateLevel:'village',capacity,population:50,referencePopulation:50,agglomerationCoefficient:1,infrastructureCapacity:50,congestionCoefficient:1,approved:true};
 const r=m.evaluateUrbanHierarchy(x);assert.equal(r.congestion,.5);assert.equal(r.preserveCityId,true);assert.equal(r.automaticPopulationChange,false);assert.equal(m.evaluateUrbanHierarchy({...x,approved:false}).hazard,0);
});
test('metropolitan linkage does not merge administrations',()=>{
 const x={...b,candidateMetroId:'m',assessmentRef:'a',coefficientRef:'k',cityIds:['a','b'],values:Array(5).fill(.5),weights:[1,0,0,0,0],conditionsMet:true};
 const r=m.evaluateMetropolitanFormation(x);assert.equal(r.linkage,.5);assert.equal(r.automaticAdministrativeMerger,false);assert.throws(()=>m.evaluateMetropolitanFormation({...x,cityIds:['a','a']}));
});
test('urban recovery compares capacity without changing population',()=>{
 const r=m.evaluateUrbanRecovery({...b,cityId:'c',infrastructureRef:'i',heritageRef:'h',industryRef:'p',transportRef:'t',assessmentRef:'a',mode:'recovery',before:capacity,after:{food:100,housing:100,water:100}});
 assert.equal(r.before,80);assert.equal(r.after,100);assert.equal(r.automaticPopulationChange,false);
});
