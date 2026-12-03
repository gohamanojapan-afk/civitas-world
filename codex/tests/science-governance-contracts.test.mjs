import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/science-governance-contracts.mjs';
test('mortality owner',()=>assert.equal(m.describeDiseaseMortality({diseaseId:'d',ageGroup:'a',nutrition:.5,medicalAccess:.5,medicalPressureRef:'p',mortality:.1,calculationRef:'c'}).populationOwner,'SM-03'));
test('surveillance separate evidence',()=>assert.equal(m.describeDiseaseSurveillance({diseaseId:'d',regionId:'r',actualStateRef:'a',observedStateRef:'o',diagnosticCapacity:.5}).observationsVerified,false));
test('no forced collapse',()=>assert.equal(m.describeEpidemicReorganization({regionId:'r',assessmentRef:'a'}).automaticCollapse,false));
test('authority independent',()=>assert.equal(m.describeAcademicStanding({actorId:'a',knowledge:100,researchCapacity:0,internationalRecognition:0,assessmentRef:'e'}).internationalRecognition,0));
test('golden age not forced',()=>assert.equal(m.describeAcademicGoldenAge({regionId:'r',durationYears:50,researchRef:'a',educationRef:'b',assessmentRef:'c'}).automaticRecognition,false));
test('source registries',()=>{const g=m.describeScienceGovernance();assert.equal(Object.keys(g.schedule).length,11);assert.equal(g.parameters.automaticSecularization,0);assert.deepEqual(g.parameters.initialResearchMultiplier,[3,5]);assert.equal(g.validationCases.length,14);assert.equal(g.foreignWritesAllowed,false)});
