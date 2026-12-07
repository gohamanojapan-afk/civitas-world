import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/integration-social-laws.mjs';
const base={communityId:'c',conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('national identity can increase or decline independently of ethnicity',()=>{
 const x={...base,populationRef:'p',coefficientRef:'coeff',current:.5,contact:1,trust:1,discrimination:0,alpha:1,beta:1,years:1};
 const r=m.evaluateNationalIdentityChange(x);assert.ok(r.proposedIdentity>.5);assert.equal(r.automaticEthnicFusion,false);assert.equal(r.committed,false);
 const decline=m.evaluateNationalIdentityChange({...x,contact:0,discrimination:1});assert.ok(decline.proposedIdentity<.5);
 assert.equal(m.evaluateNationalIdentityChange({...x,years:0}).proposedIdentity,.5);
 assert.equal(m.evaluateNationalIdentityChange({...x,conditions:[{id:'external',met:false}]}).proposedIdentity,null);
 assert.throws(()=>m.evaluateNationalIdentityChange({...x,coefficientRef:''}));
});
test('ethnogenesis is an independently gated referral to population owner',()=>{
 const x={...base,contactHistoryRef:'h',assessmentRef:'a',longTermSharedLife:true};
 const r=m.evaluateEthnogenesisReferral(x);assert.equal(r.owner,'SM-03');assert.equal(r.automaticEthnicFusion,false);assert.equal(r.committed,false);
 const denied=m.evaluateEthnogenesisReferral({...x,longTermSharedLife:false});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
 assert.throws(()=>m.evaluateEthnogenesisReferral({...x,longTermSharedLife:null}));
});

test('plurality does not prescribe instability or fusion',()=>{
 const x={...base,populationRef:'p',coefficientRef:'c',ethnicGroups:[{groupId:'a',population:10},{groupId:'b',population:20}],stabilityAxes:Array(7).fill(0),weights:Array(7).fill(1)};
 const r=m.evaluatePluralCommunity(x);assert.equal(r.stability,.5);assert.equal(r.automaticInstability,false);assert.equal(r.automaticEthnicFusion,false);
 assert.equal(m.evaluatePluralCommunity({...x,ethnicGroups:[{groupId:'a',population:30}]}).stability,r.stability);
 assert.throws(()=>m.evaluatePluralCommunity({...x,ethnicGroups:[x.ethnicGroups[0],x.ethnicGroups[0]]}));
});
