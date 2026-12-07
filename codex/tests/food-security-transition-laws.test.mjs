import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/food-security-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('crop switch utility is independent of approval',()=>{
 const x={...b,farmId:'f',currentCropId:'a',candidateCropId:'b',decisionRef:'d',landRef:'l',expectedProfit:10,cost:2,risk:3,approved:true};
 assert.equal(m.evaluateCropSwitch(x).utility,5);assert.equal(m.evaluateCropSwitch({...x,approved:false}).hazard,0);
});
test('supply disruption estimates reserve time without declaring famine',()=>{
 const x={...b,regionId:'r',commodityId:'c',supplyRef:'s',reserveRef:'l',stock:100,supply:10,demand:20};
 assert.equal(m.evaluateFoodDisruption(x).depletionTime,10);assert.equal(m.evaluateFoodDisruption({...x,supply:20}).depletionTime,null);assert.equal(m.evaluateFoodDisruption(x).automaticFamine,false);
});
test('famine requires supplied conditions and affected population',()=>{
 const x={...b,regionId:'r',populationRef:'p',nutritionRef:'n',durationRef:'d',coefficientRef:'c',affectedPopulation:100,durationYears:1,values:Array(4).fill(.5),weights:[1,0,0,0],conditionsMet:true};
 const r=m.evaluateFamineAssessment(x);assert.equal(r.severity,.5);assert.equal(r.automaticMortality,false);assert.equal(m.evaluateFamineAssessment({...x,affectedPopulation:0}).hazard,0);
});
test('relief is bounded by transport distribution and reach',()=>{
 const x={...b,recipientRegionId:'r',commodityId:'c',shipmentRef:'s',distributionRef:'d',decisionRef:'q',offered:100,transport:80,distribution:50,reach:.5,approved:true};
 assert.equal(m.evaluateFoodRelief(x).effective,25);assert.equal(m.evaluateFoodRelief({...x,transport:0}).hazard,0);
});
test('recovery retains deficits and bottlenecks',()=>{
 const x={...b,regionId:'r',landRef:'l',equipmentRef:'e',skillRef:'s',fundingRef:'f',values:[0,1,1,1,1,1],net:10,local:10,seed:2,reserve:1};
 const r=m.evaluateAgriculturalRecovery(x);assert.equal(r.capacity,0);assert.equal(r.surplus,-3);assert.equal(r.automaticUrbanization,false);
});

test('reserve release is bounded by stock and approval',()=>{
 const x={...b,stateId:'s',commodityId:'c',decisionRef:'d',reserveLedgerRef:'l',mode:'reserve-release',approved:true,flows:{stock:10,produced:0,imported:0,exported:0,consumed:4,discarded:0}};
 assert.equal(m.evaluateFoodPolicy(x).proposedStock,6);assert.equal(m.evaluateFoodPolicy({...x,approved:false}).proposedStock,null);assert.throws(()=>m.evaluateFoodPolicy({...x,flows:{...x.flows,consumed:11}}));
});
test('agricultural collapse follows resource limits without compulsory civilization collapse',()=>{
 const crop={area:10,potentialYield:2,suitability:1,fertility:1,inputs:{labor:1,water:1,seed:1,energy:1,materials:1}};
 const x={...b,regionId:'r',technologyRef:'t',landRef:'l',assessmentRef:'a',mode:'collapse',before:crop,after:{...crop,inputs:{...crop.inputs,water:0}},conditionsMet:true};
 const r=m.evaluateAgriculturalTransition(x);assert.equal(r.before,20);assert.equal(r.after,0);assert.equal(r.automaticCivilizationCollapse,false);
});
test('food surplus and released labor do not force migration',()=>{
 const x={...b,regionId:'r',populationRef:'p',foodAssessmentRef:'f',laborAssessmentRef:'l',net:100,local:70,seed:10,reserve:10,productionTarget:100,productivity:5,farmLabor:30};
 const r=m.evaluateFoodUrbanization(x);assert.equal(r.surplus,10);assert.equal(r.availableLabor,10);assert.equal(r.automaticMigration,false);
});
