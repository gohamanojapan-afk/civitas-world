import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/religious-formation-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('religion formation uses numerical hazard and twelve doctrine axes',()=>{
 const x={...b,candidateReligionId:'r',socialAssessmentRef:'s',doctrineRef:'d',coefficientRef:'c',baseHazardPerYear:.2,drivers:Array(5).fill(0),coefficients:Array(5).fill(1),doctrine:Array(12).fill(50)};
 const r=m.evaluateReligionFormation(x);assert.equal(r.hazard,.2);assert.equal(r.automaticConversion,false);assert.equal(r.doctrine.length,12);
 assert.equal(m.evaluateReligionFormation({...x,conditions:[{id:'external',met:false}]}).hazard,0);
});
test('doctrine formation does not create religion automatically',()=>{
 const x={...b,candidateDoctrineId:'d',priorBeliefRef:'p',thinkerRef:'t',socialExperienceRef:'s',doctrine:Array(12).fill(50)};
 assert.equal(m.evaluateDoctrineFormation(x).automaticReligionFormation,false);assert.throws(()=>m.evaluateDoctrineFormation({...x,doctrine:[101]}));
});
test('organization capacity and state authority are distinct',()=>{
 const r=m.evaluateReligiousOrganization({...b,religionId:'r',organizationId:'o',communityRef:'c',financeRef:'f',coefficientRef:'k',values:[.5,1,1,1],exponents:[1,1,1,1]});
 assert.equal(r.capacity,.5);assert.equal(r.automaticStateAuthority,false);
});
test('reform pressure does not compel schism',()=>{
 const r=m.evaluateReligiousReform({...b,religionId:'r',organizationId:'o',reformAssessmentRef:'a',coefficientRef:'c',values:Array(5).fill(.5),weights:[1,0,0,0,0]});
 assert.equal(r.pressure,.5);assert.equal(r.automaticSchism,false);assert.deepEqual(r.effects,['propose-internal-reform']);
});
test('schism uses existing numerical hazard and independent gate',()=>{
 const x={...b,parentReligionId:'r',candidateReligionId:'s',reformAssessmentRef:'a',coefficientRef:'c',baseHazardPerYear:.4,sensitivity:1,pressure:.5,acceptance:.2,trust:.2,threshold:.1,separationCost:.1,schismConditionsMet:true};
 const r=m.evaluateReligiousSchism(x);assert.ok(Math.abs(r.hazard-.2)<1e-12);assert.equal(r.preserveParentIdentity,true);assert.equal(r.automaticPopulationTransfer,false);assert.deepEqual(r.effects,['propose-schism']);assert.throws(()=>m.evaluateReligiousSchism({...x,separationCost:undefined}));
 assert.equal(m.evaluateReligiousSchism({...x,schismConditionsMet:false}).hazard,0);
});
