import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-political-continuity.mjs';
test('succession not automatic war',()=>assert.equal(m.describeSuccessionDispute({dynastyId:'d',candidates:[{id:'a',supportRef:'s'},{id:'b',supportRef:'t'}],decisionRef:'x'}).automaticWar,false));
test('capital decline not automatic collapse',()=>assert.equal(m.describeCapitalDecline({regionId:'r',administrationRef:'a',economyRef:'e',authorityRef:'h'}).automaticCollapse,false));
test('autonomy not automatic independence',()=>assert.equal(m.describeRegionalAutonomyEvidence({regionId:'r',centralRef:'c',financeRef:'f',administrationRef:'a',diplomacyRef:'d'}).automaticIndependence,false));
test('competing governments',()=>assert.equal(m.describeCompetingGovernments({actors:[{id:'a',legitimacyRef:'l',diplomacyRef:'d'},{id:'b',legitimacyRef:'m',diplomacyRef:'e'}]}).automaticRecognition,false));
test('settlement referral',()=>assert.equal(m.describeCivilSettlement({warId:'w',kind:'negotiation',agreementRef:'a'}).committed,false));
test('aid preserves autonomy',()=>assert.equal(m.describeAidAutonomy({donor:'a',recipient:'b',donorPurposeRef:'p',recipientPurposeRef:'q'}).automaticObedience,false));
test('historical scope deduplicates participants',()=>assert.deepEqual(m.describeHistoricalConflictScope({warId:'w',participants:['a','a','b'],populationRef:'p',economyRef:'e',geographyRef:'g',civilizationRef:'c',classificationRef:'x'}).participants,['a','b']));
