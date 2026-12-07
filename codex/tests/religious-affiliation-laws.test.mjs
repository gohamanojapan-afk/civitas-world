import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateAffiliationTransition} from '../src/religious-affiliation-laws.mjs';
const x={groupId:'g',populationRef:'p',assessmentRef:'a',affiliationIds:['a','b','none'],unaffiliatedId:'none',population:[100,20,10],transitionRows:[[.8,.1,.1],[0,1,0],[0,0,1]],conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('conversion preserves integer population including nonaffiliation',()=>{
 const r=evaluateAffiliationTransition(x);assert.deepEqual(r.proposedPopulation,[80,30,20]);assert.equal(r.total,130);assert.equal(r.globalPopulationDelta,0);assert.equal(r.committed,false);
 assert.equal(evaluateAffiliationTransition({...x,conditions:[{id:'external',met:false}]}).proposedPopulation,null);
 assert.throws(()=>evaluateAffiliationTransition({...x,unaffiliatedId:'missing'}));
 assert.throws(()=>evaluateAffiliationTransition({...x,transitionRows:[[.5,0,0],...x.transitionRows.slice(1)]}));
});
