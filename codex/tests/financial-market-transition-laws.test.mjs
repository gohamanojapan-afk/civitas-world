import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/financial-market-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('price dynamics use existing valuation and price model',()=>{
 const x={...b,assetId:'a',currencyId:'c',marketRef:'m',coefficientRef:'k',flows:[10],terminal:90,discountRate:0,price:50,order:0,momentum:0,coefficients:[0,1,0]};
 const r=m.evaluateAssetPriceChange(x);assert.equal(r.fairValue,100);assert.ok(Math.abs(r.proposedPrice-100)<1e-10);assert.equal(r.automaticBubbleDeclaration,false);
});
test('margin stress distinguishes shortfall from sale',()=>{
 const x={...b,positionId:'p',currencyId:'c',ledgerRef:'l',marginRuleRef:'m',assetValue:100,debt:80,minimumMargin:.3};
 const r=m.evaluateMarginStress(x);assert.equal(r.restoration.cashRepayment,10);assert.equal(r.automaticSale,false);
 assert.equal(m.evaluateMarginStress({...x,debt:50}).hazard,0);
});
test('FX uses explicit domestic-per-foreign unit',()=>{
 const x={...b,domesticCurrencyId:'a',foreignCurrencyId:'b',marketRef:'m',coefficientRef:'k',domesticBasket:100,foreignBasket:1,rate:50,orderSignal:0,riskSignal:0,coefficients:[0,1,0]};
 const r=m.evaluateForeignExchange(x);assert.equal(r.ppp,100);assert.ok(Math.abs(r.proposedRate-100)<1e-10);assert.throws(()=>m.evaluateForeignExchange({...x,foreignCurrencyId:'a'}));
});
test('currency crisis separates reserve coverage and funding gap',()=>{
 const x={...b,currencyId:'c',reserveLedgerRef:'l',assessmentRef:'a',reserves:20,obligations:40,maturing:30,interest:5,cash:10,newFunding:5,assessmentMet:true};
 const r=m.evaluateCurrencyCrisis(x);assert.equal(r.reserveCoverage,.5);assert.equal(r.fundingGap,20);assert.equal(r.automaticDevaluation,false);
 assert.equal(m.evaluateCurrencyCrisis({...x,assessmentMet:false}).hazard,0);
});
test('multiple international currencies can coexist',()=>{
 const x={...b,currencyRegionRef:'r',assessmentRef:'a',coefficientRef:'k',weights:[1,0,0,0,0,0,0,0],currencies:[{currencyId:'a',values:Array(8).fill(.5)},{currencyId:'b',values:Array(8).fill(.5)}]};
 assert.deepEqual(m.evaluateInternationalCurrency(x).currencies.map(c=>c.score),[.5,.5]);assert.equal(m.evaluateInternationalCurrency(x).automaticExclusiveReserveCurrency,false);
});
test('financial recovery dimensions evolve independently',()=>{
 const x={...b,economyId:'e',assessmentRef:'a',coefficientRef:'k',years:10,dimensions:[{dimensionId:'credit',current:0,target:1,halfLife:10},{dimensionId:'settlement',current:1,target:1,halfLife:10}]};
 assert.deepEqual(m.evaluateFinancialRecovery(x).proposedDimensions.map(d=>d.value),[.5,1]);assert.equal(m.evaluateFinancialRecovery(x).automaticDebtCancellation,false);
});
