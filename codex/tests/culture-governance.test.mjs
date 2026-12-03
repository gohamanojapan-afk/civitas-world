import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/culture-governance.mjs';
test('source schedule and provisional parameters',()=>{const r=m.describeCultureGovernance();assert.equal(r.schedule.transmission,'quarterly');assert.equal(r.parameters.preferenceHalfLifeYears,20);assert.equal(r.automaticApplication,false);assert.equal(r.foreignWritesAllowed,false)});
test('policy not executed',()=>assert.equal(m.describeTourismPolicy({regionId:'r',kind:'capacity-limit',policyId:'p'}).implementationVerified,false));
test('influence directional',()=>{assert.equal(m.describeInfluenceDirection({from:'a',to:'b',cultureId:'c',strength:1}).reciprocityAssumed,false);assert.throws(()=>m.describeInfluenceDirection({from:'a',to:'a',cultureId:'c',strength:1}))});
test('center change preserves lineages',()=>assert.equal(m.proposeCulturalCenterReview({previous:'a',candidate:'b',evidenceId:'e'}).originalLineageCount,6));
test('archive not storage verification',()=>assert.equal(m.describeCultureArchive({subjectId:'a',kind:'artist',recordId:'r'}).storageVerified,false));
test('validation inventory',()=>assert.equal(m.cultureValidationCases.length,12));
