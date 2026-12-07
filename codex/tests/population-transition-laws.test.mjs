import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/population-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('refugee movement is bounded and blocked population remains',()=>{
 const x={...b,groupId:'g',originId:'a',destinationId:'b',populationLedgerRef:'l',assessmentRef:'a',coefficientRef:'c',base:.2,severityResponse:1,vulnerabilityResponse:1,accessResponse:1,population:100,desired:80,transport:30,finance:50,admission:40};
 const r=m.evaluateRefugeeMovement(x);assert.deepEqual(r.movement,{evacuated:30,blocked:50,remaining:70});assert.equal(r.automaticConflict,false);
});
test('return conserves residents and transit',()=>{
 const x={...b,groupId:'g',originId:'a',destinationId:'b',populationLedgerRef:'l',safetyAssessmentRef:'s',origin:100,transit:10,destination:20,desired:30,transport:20,finance:30,admission:30,arrivals:15,conditionsMet:true};
 assert.deepEqual(m.evaluateReturnMigration(x).proposedPopulation,{origin:80,transit:15,destination:35});
 assert.equal(m.evaluateReturnMigration({...x,conditionsMet:false}).proposedPopulation,null);
});
test('integration does not compel ethnic fusion',()=>{
 const axes=Array.from({length:6},()=>({current:.5,alpha:1,contact:1,trust:1,beta:1,exclusion:0}));
 const r=m.evaluateCulturalIntegration({...b,firstGroupId:'a',secondGroupId:'b',assessmentRef:'a',coefficientRef:'c',current:.5,alpha:1,contact:1,trust:1,beta:1,separation:0,years:1,axes});
 assert.ok(r.proposedDistance<.5);assert.ok(r.proposedIntegration[0]>.5);assert.equal(r.automaticEthnicFusion,false);
});
test('new ethnic identity retains parent lineage, revival retains old ID',()=>{
 const x={...b,candidateEthnicId:'c',lineageRef:'l',identityAssessmentRef:'a',coefficientRef:'k',mode:'formation',parentIds:['a','b'],values:Array(5).fill(50),weights:[1,0,0,0,0],conditionsMet:true};
 assert.equal(m.evaluateEthnicIdentity(x).score,50);assert.equal(m.evaluateEthnicIdentity(x).preserveParentIds,true);
 assert.equal(m.evaluateEthnicIdentity({...x,mode:'revival',candidateEthnicId:'a'}).lawId,'WL-SM-03-ETHNIC-REVIVAL');
 assert.throws(()=>m.evaluateEthnicIdentity({...x,candidateEthnicId:'a'}));
});
test('ethnic movement does not grant independence automatically',()=>{
 const r=m.evaluateEthnicPoliticalMovement({...b,groupId:'g',stateId:'s',movementId:'m',assessmentRef:'a',values:[1,1,1,1,1],weights:[1,1,1,1,1]});
 assert.equal(r.utility,3);assert.equal(r.automaticIndependence,false);
});
test('group split and merge preserve additive stocks',()=>{
 const x={...b,firstGroupId:'a',secondGroupId:'b',ledgerRef:'l',lineageRef:'h',attributeAssessmentRef:'a',stockIds:['population','money'],first:[100,1000],transfers:[30,200],mode:'split',approved:true};
 assert.deepEqual(m.evaluateGroupStockChange(x).proposedStocks,{remaining:[70,800],transferred:[30,200]});
 assert.deepEqual(m.evaluateGroupStockChange({...x,mode:'merge',second:[30,200]}).proposedStocks,{merged:[130,1200]});
 assert.throws(()=>m.evaluateGroupStockChange({...x,transfers:[101,0]}));
});
