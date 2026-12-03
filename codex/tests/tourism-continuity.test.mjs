import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/tourism-continuity.mjs';
test('demand evidence not calculated',()=>assert.equal(m.describeTravelDemand({originId:'a',destinationId:'b',population:100,travelAbility:.5,attractiveness:1,cost:2,safety:1,entryAccess:0}).demandComputed,false));
test('return does not create population',()=>{const r=m.proposeTravelContinuation({travelerId:'p',residenceId:'a',currentRegionId:'b',kind:'return'});assert.equal(r.proposedRegionId,'a');assert.equal(r.populationCreated,0)});
test('migration request not residence mutation',()=>assert.equal(m.proposeTravelContinuation({travelerId:'p',residenceId:'a',currentRegionId:'b',kind:'migration-request'}).residenceChanged,false));
test('pilgrimage not forced',()=>assert.equal(m.describePilgrimage({siteId:'s',religionId:'r',originId:'a',demandEvidenceId:'e'}).automaticTravel,false));
test('recovery not forced',()=>assert.equal(m.describeTourismChange({regionId:'a',kind:'recovery',evidenceId:'e',safety:1,transport:2,economicCapacity:3}).automaticRecovery,false));
test('industry refers real economy',()=>assert.equal(m.describeTourismIndustry({industryId:'i',kind:'guiding',regionId:'a'}).referral,'SM-05'));
