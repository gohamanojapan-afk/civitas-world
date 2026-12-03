import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/frontier-governance-registry.mjs';
test('visitor does not create population',()=>assert.equal(m.describeForeignPresence({personId:'p',regionId:'r',kind:'pilgrim',safety:.5,rightsRef:'x'}).populationCreated,0));
test('resolution does not trigger war',()=>assert.equal(m.describeDiplomaticResolution({incidentId:'i',kind:'arbitration',decisionRef:'d'}).automaticWar,false));
test('joint development does not transfer sovereignty',()=>assert.equal(m.describeInternationalManagement({regionId:'r',kind:'joint-resource-development',actorIds:['a','b'],agreementRef:'x'}).automaticSovereigntyTransfer,false));
test('resident reactions independent',()=>assert.equal(m.describeResourceInterest({resourceId:'r',actorId:'a',economicRef:'e',strategicRef:'s',support:.2,opposition:.8,dependence:1}).dependence,1));
test('civilization shift preserves six lineages',()=>assert.equal(m.describeCivilizationShift({from:'a',to:'b',economicRef:'e',academicRef:'a',religiousRef:'r',politicalRef:'p'}).originalLineages,6));
test('archive not yet persisted',()=>assert.equal(m.describeFrontierArchive({recordId:'r',subjectId:'s',kind:'autonomy'}).storageVerified,false));
test('registry exact source values',()=>{const g=m.describeFrontierGovernance();assert.equal(Object.keys(g.schedule).length,10);assert.equal(g.validationCases.length,13);assert.equal(g.parameters.applyLegacyMultiplier,false);assert.ok(Math.abs(Object.values(g.supportWeights).reduce((a,b)=>a+b,0)-1)<1e-12);assert.equal(g.foreignWritesAllowed,false)});
