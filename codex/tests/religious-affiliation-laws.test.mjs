import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateAffiliationTransition,evaluateReligiousExpression,evaluateReligiousPolicy,evaluateFaithStrengthChange} from '../src/religious-affiliation-laws.mjs';
const x={groupId:'g',populationRef:'p',assessmentRef:'a',affiliationIds:['a','b','none'],unaffiliatedId:'none',population:[100,20,10],transitionRows:[[.8,.1,.1],[0,1,0],[0,0,1]],conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('conversion preserves integer population including nonaffiliation',()=>{
 const r=evaluateAffiliationTransition(x);assert.deepEqual(r.proposedPopulation,[80,30,20]);assert.equal(r.total,130);assert.equal(r.globalPopulationDelta,0);assert.equal(r.committed,false);
 assert.equal(evaluateAffiliationTransition({...x,conditions:[{id:'external',met:false}]}).proposedPopulation,null);
 assert.throws(()=>evaluateAffiliationTransition({...x,unaffiliatedId:'missing'}));
 assert.throws(()=>evaluateAffiliationTransition({...x,transitionRows:[[.5,0,0],...x.transitionRows.slice(1)]}));
});

test('expression changes preserve affiliation and integer population',()=>{
 const a={...x,religionId:'a',publicCount:80,privateCount:20,toPrivate:15,toPublic:5};
 const r=evaluateReligiousExpression(a);assert.deepEqual(r.proposedExpression,{publicCount:70,hiddenCount:30});assert.equal(r.primaryAffiliationDelta,0);
 assert.throws(()=>evaluateReligiousExpression({...a,toPrivate:81}));
 assert.equal(evaluateReligiousExpression({...a,conditions:[{id:'external',met:false}]}).proposedExpression,null);
});
test('legal and effective religious policy are independent',()=>{
 const r=evaluateReligiousPolicy({...x,stateId:'s',policyRef:'p',legal:Array(6).fill(1),effective:Array(6).fill(0)});
 assert.equal(r.profile.legal[0],1);assert.equal(r.profile.effective[0],0);assert.equal(r.automaticConversion,false);
});
test('faith strength may decline without automatic conversion',()=>{
 const a={...x,religionId:'a',driverRef:'d',coefficientRef:'c',current:1,target:0,halfLife:10,years:10};
 const r=evaluateFaithStrengthChange(a);assert.equal(r.proposedStrength,.5);assert.equal(r.automaticSecularization,false);assert.equal(r.automaticAffiliationChange,false);
 assert.equal(evaluateFaithStrengthChange({...a,years:0}).proposedStrength,1);
});
