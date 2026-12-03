import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-social-continuity.mjs';
test('fatigue evidence and source weights',()=>{assert.ok(Math.abs(Object.values(m.fatigueWeights).reduce((a,b)=>a+b,0)-1)<1e-12);assert.equal(m.describeFatigueEvidence({groupId:'g',regionId:'r',before:80,after:60,factors:Object.fromEntries(Object.keys(m.fatigueWeights).map(k=>[k,50])),recoveryRef:'r',calculationRef:'c'}).computed,false)});
test('deduplicate loss referrals',()=>assert.deepEqual(m.describePopulationLossReview({warId:'w',recordIds:['a','a']}).records,['a']));
test('population owner',()=>assert.equal(m.describeDisplacementEvidence({warId:'w',migrationRef:'m',birthRef:'b',populationRef:'p'}).owner,'SM-03'));
test('asset loss not committed',()=>assert.equal(m.describeCivilianAssetLoss({assetId:'a',kind:'heritage',physicalLoss:20,valuationRef:'v',damageRef:'d'}).committed,false));
test('territorial layers separate',()=>assert.equal(m.describeTerritorialLayers({regionId:'r',legal:'a',military:'b',administrative:'c',political:null,social:null}).automaticIntegration,false));
test('rights separate',()=>assert.equal(m.describeCivilianRightsEvidence({regionId:'r',legalRightsRef:'a',effectiveRightsRef:'b',harmRef:'h',authorityContinuityRef:'c'}).effectiveRightsRef,'b'));
test('recovery not forced',()=>assert.equal(m.describeRecoveryTimeline({regionId:'r',shortTermRef:'s',longTermRef:'l',economicRef:'e'}).automaticRecovery,false));
