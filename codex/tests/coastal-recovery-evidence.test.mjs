import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/coastal-recovery-evidence.mjs';
test('finance requires ledger reference',()=>assert.throws(()=>m.describeRecoveryFinance({regionId:'r',expenditure:1,taxRevenue:1,debt:0})));
test('resource shortfall',()=>assert.equal(m.describeRecoveryConstraints({regionId:'r',required:{finance:3,labor:2,materials:1},available:{finance:1,labor:2,materials:1},outmigration:1}).deficits.finance,2));
test('adaptation coverage bounded',()=>assert.throws(()=>m.describeAdaptationGroup({regionId:'r',groupId:'g',income:1,technologyRef:'t',coverage:2,maintenance:1})));
test('signed sea level',()=>assert.equal(m.describeSeaLevelEvidence({temperatureAnomaly:-1,iceMass:1,thermalExpansion:-1,seaLevel:-2,calculationRef:'c'}).seaLevel,-2));
test('land fraction does not erase state',()=>{const x={tileId:'t',elevationDistributionRef:'e',calculationRef:'c',before:.5,after:0};assert.equal(m.validateLandFraction(x).automaticExtinction,false);assert.throws(()=>m.validateLandFraction({...x,after:1.1}))});
test('coastal exposure is not map update',()=>assert.equal(m.describeCoastalExposure({tileId:'t',exposure:{urban:.1,farmland:.2,industry:.3,transport:.4},defenseRef:'d',mapRevisionRef:'m'}).mapUpdated,false));
