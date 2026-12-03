import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/environment-transition.mjs';
test('zero habitable territory preserves identity',()=>assert.equal(m.proposeTerritoryContinuity({stateId:'s',habitableFraction:0,kind:'exile-government',accepted:true}).automaticExtinction,false));
test('new land not automatic ownership',()=>assert.deepEqual(m.proposeNewLand({tileId:'t',cause:'volcanism',landFraction:.2,accepted:true}).effects,['refer-to-SM02','refer-to-SM07','refer-to-SM12']));
test('multiple migration reasons coexist',()=>assert.equal(m.describeEnvironmentalMigration({groupId:'g',reasons:{environmental:1,economic:1,political:1}}).reasons.political,1));
test('environmental ideas referred',()=>assert.deepEqual(m.proposeEnvironmentalIdea({regionId:'r',kind:'religious',evidenceId:'e',accepted:true}).effects,['refer-to-SM08']));
test('policy existence separate from enforcement',()=>assert.equal(m.describeEnvironmentalPolicy({actorId:'a',kind:'regulation',legallyEstablished:true,implementationCapacity:0}).implementationCapacity,0));
test('community does not force integration',()=>assert.equal(m.proposeEnvironmentalCommunity({kind:'climate',members:['a','b'],accepted:true}).automaticIntegration,false));
test('legacy types and duplicate guard',()=>{assert.equal(m.environmentLegacyKinds.length,12);assert.equal(m.proposeEnvironmentLegacy({kind:'major-disaster',subjectId:'s',evidenceId:'e',historicalImportance:.5,assessmentMet:true,alreadyRecorded:true}).effects.length,0)});
