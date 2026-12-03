import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/disease-authority.mjs';
test('disease attributes required',()=>assert.throws(()=>m.describeDisease({diseaseId:'d',attributes:{}})));
test('immunity disease specific',()=>assert.equal(m.describeImmunity({diseaseId:'d',groupId:'g',ageGroup:'adult',kind:'vaccination',share:.5}).diseaseId,'d'));
test('transfer refers to shared movement',()=>assert.deepEqual(m.proposeDiseaseTransfer({from:'a',to:'b',diseaseId:'d',movementId:'m',channel:'pilgrimage',accepted:true}).effects,['refer-to-SM03','refer-to-SM15']));
test('faith may decline',()=>assert.equal(m.assessEpidemicSociety({regionId:'r',changes:{governmentTrust:0,religiousFaith:-1,solidarity:0,politicalDissatisfaction:0,dynasticSuccession:0,healthReform:0}}).changes.religiousFaith,-1));
test('authority referred',()=>assert.deepEqual(m.assessAcademicAuthority({actorId:'a',factors:{originalResearch:1,discoveries:1,education:1,internationalTrust:0,institutionHistory:0,preservation:0}}).effects,['refer-to-SM10']));
test('no original privilege',()=>assert.equal(m.proposeAcademicHegemony({incumbent:'a',challenger:'b',accepted:true}).originalCivilizationPrivilege,false));
