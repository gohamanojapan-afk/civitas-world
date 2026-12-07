import test from 'node:test';import assert from 'node:assert/strict';import * as s from '../src/sovereignty.mjs';
test('legal and effective sovereignty independent',()=>{const legal=Object.fromEntries(s.sovereigntyAxes.map(k=>[k,0]));const effective={...legal,military:1};assert.equal(s.assessSovereignty({legal,effective}).effective.military,1)});
test('exclusive conflict',()=>assert.equal(s.assessMembershipConflicts([{communityId:'a',axis:'currency',exclusive:true},{communityId:'b',axis:'currency',exclusive:true}]).conflicts.length,1));
test('nonexclusive overlap',()=>assert.equal(s.assessMembershipConflicts([{communityId:'a',axis:'trade',exclusive:false},{communityId:'b',axis:'trade',exclusive:false}]).conflicts.length,0));
test('nested cycle rejected',()=>{assert.equal(s.validateNestedMembership([{memberId:'a',communityId:'b'},{memberId:'b',communityId:'c'}]).acyclic,true);assert.throws(()=>s.validateNestedMembership([{memberId:'a',communityId:'b'},{memberId:'b',communityId:'a'}]))});
test('hegemony leadership can change',()=>assert.deepEqual(s.assessHegemony({members:[{stateId:'a',influence:.2},{stateId:'b',influence:.8}]}).leadingIds,['b']));
test('province retains state id',()=>assert.equal(s.proposeProvince({stateId:'a',empireId:'b',accepted:true}).preserveStateId,true));
test('three identity routes',()=>{const x={predecessorIds:['a','b'],historicalStateId:'old',accepted:true};for(const [mode,resultId] of [['restore','old'],['absorb','a'],['new','c']])assert.equal(s.proposeReunificationIdentity({...x,mode,resultId}).preserveLineage,true);assert.throws(()=>s.proposeReunificationIdentity({...x,mode:'new',resultId:'a'}))});

test('sovereignty delegation checks complete claims and preserves separate legal/effective profiles',()=>{
 const legal=Object.fromEntries(s.sovereigntyAxes.map(k=>[k,0]));
 const x={ownerId:'a',recipientId:'b',axis:'currency',exclusive:true,existingClaims:[],membershipEdges:[{memberId:'a',communityId:'b'}],profile:{legal,effective:{...legal,currency:.5}},conditions:[{id:'external',met:true}],hazardPerYear:.3};
 const before=JSON.stringify(x);const r=s.evaluateSovereigntyDelegation(x);assert.equal(r.hazard,.3);assert.equal(r.profile.effective.currency,.5);assert.equal(r.profile.legal.currency,0);assert.equal(r.committed,false);assert.equal(JSON.stringify(x),before);
 const denied=s.evaluateSovereigntyDelegation({...x,existingClaims:[{owner:'a',right:'currency',recipient:'c',exclusive:false}]});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
 assert.equal(s.evaluateSovereigntyDelegation({...x,existingClaims:[{owner:'other',right:'currency',recipient:'c',exclusive:true}]}).eligible,true);
 assert.throws(()=>s.evaluateSovereigntyDelegation({...x,membershipEdges:[...x.membershipEdges,{memberId:'b',communityId:'a'}]}));
 assert.throws(()=>s.evaluateSovereigntyDelegation({...x,conditions:[]}));
});
