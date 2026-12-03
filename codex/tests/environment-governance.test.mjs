import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/environment-governance.mjs';
test('source parameters provisional',()=>{const x=m.describeEnvironmentGovernance();assert.equal(x.parameters.forestRegenerationPerYear,.03);assert.equal(x.parameters.disasterRate,null);assert.equal(x.automaticApplication,false);assert.equal(x.foreignWritesAllowed,false)});
test('schedule',()=>assert.equal(m.environmentSchedule.disaster,'stochastic-event'));
test('center review',()=>{const x={kind:'industry',from:'a',to:'b',evidenceId:'e'};assert.equal(m.proposeEnvironmentalCenterReview(x).automaticTransfer,false);assert.throws(()=>m.proposeEnvironmentalCenterReview({...x,to:'a'}))});
test('policy axes independent',()=>assert.equal(m.describeEnvironmentalPolicyImpact({policyId:'p',shortTermCost:1,benefits:{health:2,resourcePreservation:3,disasterMitigation:4,newIndustry:5}}).netValueComputed,false));
test('adaptation not deterministic',()=>assert.equal(m.describeCivilizationAdaptation({regionId:'r',trade:'t'}).automaticCollapse,false));
test('archive contract',()=>{assert.equal(m.describeEnvironmentalArchive({kind:'climate',recordId:'r',subjectId:'s'}).storageVerified,false);assert.equal(m.environmentValidationCases.length,12)});
