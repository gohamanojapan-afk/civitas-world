import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/governance-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('legitimacy recovers independently in eight dimensions',()=>{
 const x={...b,stateId:'s',observerId:'o',assessmentRef:'a',coefficientRef:'c',years:1,axes:Array.from({length:8},(_,i)=>({current:.5,achievement:i===0?1:0,failure:i===1?1:0,gain:1,loss:1})),weights:[1,0,0,0,0,0,0,0]};
 const r=m.evaluateLegitimacyRecovery(x);assert.ok(r.proposedAxes[0]>.5);assert.ok(r.proposedAxes[1]<.5);assert.equal(r.proposedAxes[2],.5);assert.equal(r.automaticGovernmentSupport,false);
 assert.equal(m.evaluateLegitimacyRecovery({...x,conditions:[{id:'external',met:false}]}).proposedAxes,null);
});
test('governance adjustment compares utilities without compulsory change',()=>{
 const x={...b,stateId:'s',regionId:'r',institutionRef:'i',decisionRef:'d',coefficientRef:'c',centralDrivers:[4,1,1,1],localDrivers:[2,2,1,1],kind:'decentralize',accepted:true};
 const r=m.evaluateGovernanceAdjustment(x);assert.equal(r.centralUtility,1);assert.equal(r.localUtility,2);assert.equal(r.automaticCollapse,false);
 assert.equal(m.evaluateGovernanceAdjustment({...x,accepted:false}).hazard,0);assert.equal(m.evaluateGovernanceAdjustment({...x,kind:'retain'}).hazard,0);
});
test('separation law preserves legal and effective autonomy independently',()=>{
 const x={...b,stateId:'s',regionId:'r',assessmentRef:'a',coefficientRef:'c',legal:Array(5).fill(0),effective:Array(5).fill(1),base:.4,sensitivity:1,separateUtility:1,stayUtility:1,conditionsMet:true};
 const r=m.evaluateLocalSeparation(x);assert.equal(r.hazard,.2);assert.equal(r.profile.effective[0],1);assert.equal(r.profile.legal[0],0);assert.equal(r.automaticIndependence,false);
 assert.equal(m.evaluateLocalSeparation({...x,conditionsMet:false}).hazard,0);
});
test('state functions may recover or decline independently',()=>{
 const x={...b,stateId:'s',assessmentRef:'a',coefficientRef:'c',years:10,functions:[{functionId:'administration',current:1,target:0,halfLife:10},{functionId:'justice',current:0,target:1,halfLife:10}]};
 const r=m.evaluateStateFunctionChange(x);assert.deepEqual(r.proposedFunctions.map(a=>a.value),[.5,.5]);assert.equal(r.automaticStateCollapse,false);assert.equal(r.preserveHistoricalIdentity,true);
 assert.throws(()=>m.evaluateStateFunctionChange({...x,functions:[x.functions[0],x.functions[0]]}));
});
