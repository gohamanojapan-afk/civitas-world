import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/history-memory.mjs';
const era={scope:'region',scopeId:'r',evidenceId:'e',candidateName:'Age of cities',structuralChangeMet:true,durationMet:true};
test('era requires structural persistence',()=>{assert.equal(m.proposeEraReview(era).effects.length,1);assert.equal(m.proposeEraReview({...era,durationMet:false}).effects.length,0)});
test('no fixed sequence',()=>assert.equal(m.proposeEraReview(era).fixedSequence,false));
test('era names independent',()=>assert.equal(m.describeEraInterpretation({eraId:'a',contemporaryName:'A',retrospectiveName:'B',evidenceId:'e'}).retrospectiveName,'B'));
test('memory group scope',()=>assert.equal(m.describeCollectiveMemory({groupId:'g',groupKind:'class',eventId:'e',strength:1}).groupKind,'class'));
test('reconciliation preserves fact',()=>assert.equal(m.proposeMemoryDiplomacy({from:'a',to:'b',eventId:'e',kind:'reconciliation',assessmentMet:true}).eraseHistoricalFact,false));
test('claim cannot change rights',()=>{const r=m.describeHistoricalClaim({sourceId:'s',subjectId:'p',kind:'claim'});assert.equal(r.automaticRightsChange,false);assert.equal(r.automaticValidation,false);assert.equal(r.automaticTerritoryChange,false)});
