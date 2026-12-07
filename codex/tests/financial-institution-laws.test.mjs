import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/financial-institution-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('central bank formation is conditional and creates no money automatically',()=>{
 const x={...b,currencyId:'c',candidateBankId:'b',settlementAssessmentRef:'s',institutionRef:'i',decisionRef:'d',conditionsMet:true};
 assert.equal(m.evaluateCentralBankFormation(x).lawId,'WL-CENTRAL-BANK');assert.equal(m.evaluateCentralBankFormation(x).automaticMoneyCreation,false);assert.equal(m.evaluateCentralBankFormation({...x,conditionsMet:false}).hazard,0);
});
test('crisis responses do not guarantee recovery',()=>{
 const x={...b,economyId:'e',crisisRef:'c',decisionRef:'d',fundingRef:'f',liabilityRef:'l',mode:'debt-restructuring',approved:true};
 assert.equal(m.evaluateFinancialCrisisResponse(x).automaticRecovery,false);assert.equal(m.evaluateFinancialCrisisResponse({...x,approved:false}).hazard,0);
});
test('currency strength is not automatic financial center replacement',()=>{
 const x={...b,regionRef:'r',assessmentRef:'a',coefficientRef:'c',weights:[1,0,0,0,0,0,0,0],centers:[{centerId:'a',currencyId:'c',currencyValues:Array(8).fill(.5)},{centerId:'b',currencyId:'c',currencyValues:Array(8).fill(.5)}]};
 assert.equal(m.evaluateFinancialCenterChange(x).selectedCenterId,null);assert.equal(m.evaluateFinancialCenterChange(x).automaticCenterTransfer,false);
});
test('financial union uses shared law and respects acceptance',()=>{
 const x={...b,communityId:'c',currencyProposalRef:'p',centralBankRef:'b',fiscalIntegrationRef:'f',costAssessmentRef:'a',commonCurrency:true,centralBank:false,fiscalTransfers:false,accepted:true};
 const r=m.evaluateFinancialUnion(x);assert.equal(r.lawId,'WL-SM11-CURRENCY-INTEGRATION');assert.equal(r.dimensions.fiscalIntegration,false);assert.equal(m.evaluateFinancialUnion({...x,accepted:false}).hazard,0);
});
test('split uses shared law without debt cancellation',()=>{
 const x={...b,stateId:'s',currencyRef:'c',liabilitiesRef:'l',decisionRef:'d',kind:'issue-new',accepted:true};
 const r=m.evaluateFinancialSplit(x);assert.equal(r.lawId,'WL-SM11-CURRENCY-SEPARATION');assert.equal(r.mode,'new');assert.equal(r.automaticDebtCancellation,false);assert.equal(m.evaluateFinancialSplit({...x,accepted:false}).hazard,0);
});
