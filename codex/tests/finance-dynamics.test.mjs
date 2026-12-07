import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/finance-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('money formation uses existing hazard without requiring state',()=>{
 const x={...b,candidateCurrencyId:'c',assessmentRef:'a',coefficientRef:'k',base:.4,utility:1,sensitivity:1,threshold:1,trade:1,barterInefficiency:1,trust:1,fiscalDemand:1,storeOfValue:1,settlementTechnology:1};
 const r=m.assessMoneyFormation(x);assert.equal(r.hazard,.2);assert.equal(r.stateRequired,false);assert.equal(m.assessMoneyFormation({...x,conditions:[{id:'external',met:false}]}).hazard,0);
});
test('trust can decline and recover without extinction',()=>{
 const x={...b,currencyId:'c',assessmentRef:'a',coefficientRef:'k',scores:Array(8).fill(0),weights:[1,0,0,0,0,0,0,0],current:1,years:10,halfLife:10};
 assert.equal(m.evaluateCurrencyTrustChange(x).proposedTrust,.5);assert.equal(m.evaluateCurrencyTrustChange({...x,scores:Array(8).fill(1),current:0}).proposedTrust,.5);
});
test('solvency and liquidity are separate integer diagnostics',()=>{
 const x={bankId:'b',currencyId:'c',ledgerRef:'l',assets:100n,liabilities:80n,liquidAssets:10n,due:20n,run:false,contagion:false};
 const r=m.assessBankStress(x);assert.equal(r.stress.equity,20n);assert.equal(r.stress.liquidityGap,10n);assert.equal(r.flags.insolvent,false);assert.equal(r.automaticLiquidation,false);
 assert.equal(m.assessBankStress({...x,liabilities:110n,due:0n}).flags.insolvent,true);
});
test('policy candidate requires approval',()=>{
 const x={...b,centralBankId:'b',currencyId:'c',decisionRef:'d',coefficientRef:'k',mode:'policy-rate',neutral:.01,inflation:.02,target:.02,gap:0,alpha:1,beta:1,approved:true};
 assert.equal(m.evaluateMonetaryPolicy(x).candidateRate,.03);assert.equal(m.evaluateMonetaryPolicy({...x,approved:false}).hazard,0);
});
test('fiscal stress separates deficit and refinancing gap',()=>{
 const x={stateId:'s',currencyId:'c',ledgerRef:'l',assessmentRef:'a',taxRevenue:8,revenue:10,primarySpending:8,interest:3,maturing:10,cash:1,newFunding:4,assessmentMet:true};
 const r=m.assessFiscalStress(x);assert.deepEqual(r.balances,{primary:2,overall:-1});assert.equal(r.fundingGap,8);assert.equal(r.automaticDefault,false);
});
