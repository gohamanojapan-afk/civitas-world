import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/financial-instrument-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('bond issuance uses existing valuation without creating debt',()=>{
 const x={...b,issuerId:'i',bondId:'b',currencyId:'c',fundingDecisionRef:'d',ledgerRef:'l',coupons:[5],face:100,yieldRate:.05,approved:true};
 const r=m.evaluateBondIssuance(x);assert.equal(r.presentValue,100);assert.equal(r.automaticDebtCreation,false);assert.equal(m.evaluateBondIssuance({...x,approved:false}).hazard,0);
});
test('debt settlement balances creditor claim and debtor liability',()=>{
 const x={debtId:'d',debtorId:'a',creditorId:'b',currencyId:'c',ledgerRef:'l',decisionRef:'q',outstanding:100n,repaid:20n,forgiven:30n,kind:'restructuring',accepted:true};
 const r=m.assessDebtRestructuring(x);assert.equal(r.proposedOutstanding,50n);assert.equal(r.matchingCreditorClaimReduction,50n);
 assert.throws(()=>m.assessDebtRestructuring({...x,forgiven:90n}));assert.throws(()=>m.assessDebtRestructuring({...x,kind:'deferral'}));
 assert.equal(m.assessDebtRestructuring({...x,accepted:false}).proposedOutstanding,null);
});
test('risk instrument formation never executes trade',()=>{
 const x={...b,marketId:'m',instrumentId:'i',underlyingRef:'u',settlementRuleRef:'s',counterpartyRiskRef:'r',conditionsMet:true};
 for(const kind of ['commodity-market','future','option','insurance'])assert.equal(m.evaluateRiskInstrumentFormation({...x,kind}).automaticTrade,false);
});
test('insurance payment limited by coverage and available liquidity',()=>{
 const x={...b,policyId:'p',claimId:'q',insurerId:'a',insuredId:'b',currencyId:'c',ledgerRef:'l',requested:100n,remainingCoverage:80n,liquidAssets:50n,approved:true};
 const r=m.evaluateInsuranceClaim(x);assert.equal(r.covered,80n);assert.equal(r.proposedPayment,50n);assert.equal(r.liquidityShortfall,30n);assert.equal(m.evaluateInsuranceClaim({...x,approved:false}).proposedPayment,0n);
});
