import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-reassessment.mjs';
test('revision preserves earlier evaluation',()=>{const x={kind:'person',subjectId:'s',priorId:'p',revisionId:'r',priorAt:1,at:2,evidenceId:'e'};assert.equal(m.proposeEvaluationRevision(x).retainPrior,true);assert.throws(()=>m.proposeEvaluationRevision({...x,at:1}))});
test('memory does not duplicate decay',()=>{for(const kind of ['generation','education','festival','religion','heritage','rediscovery','revival'])assert.equal(m.describeMemoryEvidence({groupId:'g',eventId:'e',kind,evidenceId:'d'}).applyLocalDecay,false)});
test('political use does not alter fact',()=>assert.equal(m.describeHistoricalUse({actorId:'a',sourceId:'s',kind:'political',claimId:'c'}).changeFact,false));
test('eras coexist',()=>{const r=m.describeConcurrentEras({at:1,eras:[{scopeId:'a',eraId:'x'},{scopeId:'b',eraId:'y'}]});assert.equal(r.eras.length,2);assert.equal(r.forceCommonEra,false)});
