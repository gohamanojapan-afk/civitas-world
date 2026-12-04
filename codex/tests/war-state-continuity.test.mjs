import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-state-continuity.mjs';
test('lineage preserves history',()=>{assert.equal(m.describeInstitutionSplit({parent:'p',children:['a','b'],historyRef:'h'}).retainParentHistory,true);assert.throws(()=>m.describeInstitutionSplit({parent:'p',children:['a','a'],historyRef:'h'}))});
test('diplomatic change not automatic',()=>assert.equal(m.describeDiplomaticChange({warId:'w',diplomacyRef:'d',agreementRef:'a',decisionRef:'r'}).automaticExpansion,false));
test('coalition registry rejects conflicting membership',()=>{const x={warId:'w',coalitions:[{id:'c',members:['a']}],neutral:['b']};assert.equal(m.describeCoalitionRegistry(x).neutral.length,1);assert.throws(()=>m.describeCoalitionRegistry({...x,neutral:['a']}))});
test('continuation requires decision',()=>assert.equal(m.describeContinuationDecision({warId:'w',assessmentRef:'a',decisionRef:'d'}).automaticContinuation,false));
test('ceasefire review not automatic',()=>assert.equal(m.describeCeasefireReview({warId:'w',ceasefireRef:'c',decisionRef:'d'}).automaticResumption,false));
test('ledger not falsely verified',()=>assert.equal(m.describeSharedResourceLedger({regionId:'r',civilianRef:'c',otherDemandRef:'o',ledgerRef:'l'}).balanceVerified,false));

test('exact resource conservation',()=>{const x={opening:10n,received:2n,used:3n,lost:1n,closing:8n,ledgerRef:'l',resourceId:'r'};assert.equal(m.validateResourceBalance(x).balanceVerified,true);assert.throws(()=>m.validateResourceBalance({...x,closing:9n}));assert.throws(()=>m.validateResourceBalance({...x,lost:-1n}))});
test('knowledge and application remain independent',()=>{const x=m.describeKnowledgeContinuity({knowledgeRef:'k',applicationRef:'a',productionRef:'p',diffusionRef:'d'});assert.equal(x.owner,'SM-15');assert.equal(x.committed,false)});
