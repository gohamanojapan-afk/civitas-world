import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/authority-decision-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('grant refusal blocks existing grant proposal',()=>{
 const x={...b,issuerId:'a',recipientId:'b',decisionRef:'d',grantType:'title',factors:{},approved:true};
 const r=m.evaluateAuthorityGrantDecision(x);assert.equal(r.lawId,'WL-SM-10-AUTHORITY-GRANT');assert.equal(r.automaticTransfer,false);
 const denied=m.evaluateAuthorityGrantDecision({...x,approved:false});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
});
test('sanction effect is an assessment, not compliance or guaranteed success',()=>{
 const x={...b,issuerId:'a',assessmentRef:'r',stage:3,targetType:'person',targetId:'b',factors:{authority:.5,dependency:.5,thirdPartySupport:1,justification:1}};
 const r=m.evaluateAuthoritySanctionReview(x);assert.equal(r.estimatedEffect,.25);assert.equal(r.automaticCompliance,false);assert.equal(r.issuerAuthorityLossPossible,true);assert.equal(r.targetId,'b');
 assert.equal(m.evaluateAuthoritySanctionReview({...x,factors:{...x.factors,dependency:0}}).estimatedEffect,0);
});
test('release requires active sanction and approval, preserves history',()=>{
 const x={...b,sanctionId:'s',decisionRef:'d',historyRef:'h',route:'reconciliation',active:true,approved:true};
 assert.equal(m.evaluateAuthoritySanctionRelease(x).preserveHistory,true);
 for(const k of ['active','approved'])assert.equal(m.evaluateAuthoritySanctionRelease({...x,[k]:false}).hazard,0);
});
