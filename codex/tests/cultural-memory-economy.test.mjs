import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/cultural-memory-economy.mjs';
test('claim not verified fact',()=>assert.equal(m.describeHistoricalInformation({informationId:'i',kind:'political-claim',knownToActor:true}).automaticallyVerified,false));
test('hero factors independent',()=>assert.equal(m.assessHeroFormation({personId:'p',factors:{achievement:0,memory:1,education:1,politicalDemand:1,religiousEvaluation:0,ethnicIdentity:1}}).factors.achievement,0));
test('posthumous influence independent',()=>assert.equal(m.describePosthumousInfluence({personId:'p',lifetimeInfluence:0,posthumousInfluence:10}).posthumousInfluence,10));
test('political link requires acceptance',()=>assert.equal(m.proposeCulturePoliticalLink({heritageId:'h',evidenceId:'e',kind:'political-movement',accepted:false}).effects.length,0));
test('historical claim does not transfer title',()=>assert.equal(m.assessHistoricalTerritoryClaim({claimantId:'a',territoryId:'t',axes:{historicalClaim:1,legalTitle:0,residentConsent:0,governanceLegitimacy:0}}).automaticTitleTransfer,false));
test('cultural industry employment',()=>assert.equal(m.describeCulturalIndustry({industryId:'i',kind:'publishing',employment:5}).employment,5));
test('demand factors not fixed coefficients',()=>assert.equal(m.describeCulturalDemand({marketId:'m',factors:{population:1,disposableIncome:0,leisure:1,attractiveness:1,price:1,transportAccess:1}}).factors.disposableIncome,0));
test('export flows separate',()=>assert.equal(m.describeCulturalExports({actorId:'a',flows:{goods:1,services:2,intellectualPropertyIncome:3}}).flows.intellectualPropertyIncome,3));
