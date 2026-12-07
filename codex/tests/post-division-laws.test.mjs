import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/post-division-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('four currency routes retain debt obligations',()=>{
 const x={...b,stateId:'s',currencyRef:'c',liabilitiesRef:'l',decisionRef:'d'};
 for(const mode of ['retain','new','foreign','common']){const r=m.evaluateCurrencySeparation({...x,mode});assert.equal(r.mode,mode);assert.equal(r.automaticDebtCancellation,false);assert.equal(r.committed,false);}
});
test('post-division supply coverage is not a fixed economic outcome',()=>{
 const x={...b,stateId:'s',supplyAssessmentRef:'s',tradeAssessmentRef:'t',aidAssessmentRef:'a',investmentAssessmentRef:'i',decisionRef:'d',domestic:[0,1],trade:.5,aid:0};
 const r=m.evaluatePostDivisionEconomy(x);assert.deepEqual(r.supply,{coverage:[.5,1],bottleneck:.5});assert.equal(r.automaticProsperity,false);assert.equal(r.automaticDecline,false);
 assert.equal(m.evaluatePostDivisionEconomy({...x,trade:1}).supply.bottleneck,1);
 assert.equal(m.evaluatePostDivisionEconomy({...x,conditions:[{id:'external',met:false}]}).hazard,0);
});
test('competing legitimacy claims remain independent',()=>{
 const x={...b,historicalStateId:'h',claimsAssessmentRef:'c',recognitionAssessmentRef:'r',claims:[{stateId:'a',values:[1,0,0,0,0,0]},{stateId:'b',values:[0,1,0,0,0,0]}]};
 const r=m.evaluateCompetingStateClaims(x);assert.deepEqual(r.claims.map(c=>c.legitimacy),x.claims.map(c=>c.values));assert.equal(r.automaticExclusiveSuccessor,false);assert.equal(r.automaticRecognition,false);
 assert.throws(()=>m.evaluateCompetingStateClaims({...x,claims:[x.claims[0],x.claims[0]]}));
});
