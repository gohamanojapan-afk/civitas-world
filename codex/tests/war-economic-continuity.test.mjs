import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/war-economic-continuity.mjs';
test('population partition',()=>{assert.equal(m.validatePopulationPartition({total:100,civilian:90,military:10}).total,100);assert.throws(()=>m.validatePopulationPartition({total:100,civilian:100,military:10}))});
test('employment does not create population',()=>assert.equal(m.describeCivilianEmploymentChange({regionId:'r',before:50,after:40,employmentRef:'e'}).populationCreated,0));
test('budget owner',()=>assert.equal(m.describePublicBudgetCompetition({regionId:'r',publicServices:10,otherExpenditure:20,ledgerRef:'l'}).owner,'SM-06'));
test('debt survives',()=>assert.equal(m.describeWarDebtContinuity({warId:'w',debtId:'d',outstanding:20,ledgerRef:'l'}).automaticCancellation,false));
test('welfare referral',()=>assert.equal(m.describePostwarWelfare({regionId:'r',beneficiaryRef:'b',employmentRef:'e',expenditure:1,ledgerRef:'l'}).committed,false));
test('regional evidence not integration',()=>assert.equal(m.describeRegionalConflictEvidence({warId:'w',regionId:'r',assessmentRef:'a',administrationRef:'b',residentSupportRef:'s'}).automaticIntegration,false));
