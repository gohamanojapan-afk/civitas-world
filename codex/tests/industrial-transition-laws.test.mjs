import test from 'node:test';import assert from 'node:assert/strict';
import * as m from '../src/industrial-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('firm formation uses expected operating profit without creating capital',()=>{
 const x={...b,candidateFirmId:'f',industryId:'i',demandRef:'d',skillsRef:'s',fundingRef:'f',decisionRef:'q',revenue:100,materials:30,wages:20,other:10,depreciation:10,conditionsMet:true};
 assert.equal(m.evaluateFirmFormation(x).expectedProfit,30);assert.equal(m.evaluateFirmFormation({...x,conditionsMet:false}).hazard,0);
});
test('solvency, liquidity and production interruption remain separate',()=>{
 const x={...b,firmId:'f',ledgerRef:'l',assessmentRef:'a',cash:10,due:20,assets:100,liabilities:80,productionStopped:false};
 const r=m.evaluateFirmStress(x);assert.equal(r.liquidityGap,10);assert.equal(r.equity,20);assert.equal(r.automaticLiquidation,false);assert.equal(m.evaluateFirmStress({...x,due:0}).hazard,0);
});
test('reorganization preserves asset history and debt',()=>{
 const x={...b,firmId:'f',decisionRef:'d',assetLedgerRef:'a',liabilityLedgerRef:'l',knowledgeRef:'k',skillsRef:'s',mode:'asset-succession',approved:true};
 const r=m.evaluateFirmReorganization(x);assert.equal(r.preserveAssetHistory,true);assert.equal(r.automaticDebtCancellation,false);
});
test('supply adaptation cannot exceed available input',()=>{
 const x={...b,industryId:'i',regionId:'r',supplyAssessmentRef:'s',inventoryRef:'l',mode:'alternative-supplier',potential:100,facility:80,inputs:[{commodityId:'c',available:30,perUnit:2}],dependencyValues:Array(6).fill(.5)};
 const r=m.evaluateSupplyAdaptation(x);assert.equal(r.output,15);assert.equal(r.requirements[0].quantity,30);assert.equal(r.automaticStockPosting,false);
 assert.throws(()=>m.evaluateSupplyAdaptation({...x,inputs:[x.inputs[0],x.inputs[0]]}));
});
test('inventory proposal rejects negative stock',()=>{
 const x={...b,facilityId:'f',commodityId:'c',ledgerRef:'l',stock:10,production:5,receipts:2,inputs:3,sales:4,losses:1};
 assert.equal(m.evaluateIndustrialStock(x).proposedStock,9);assert.throws(()=>m.evaluateIndustrialStock({...x,sales:100}));
});
test('specialization is comparative not automatic',()=>{
 const r=m.evaluateIndustrialSpecialization({...b,regionId:'r',industryId:'i',tradeRef:'t',assessmentRef:'a',forgone:10,alternative:5,dependencyValues:Array(6).fill(.5)});
 assert.equal(r.opportunityCost,2);assert.equal(r.automaticSpecialization,false);
});
test('industrial revolution requires separate conditions and preserves history',()=>{
 const x={...b,regionId:'r',industryId:'i',technologyRef:'t',capacityRef:'c',demandRef:'d',assessmentRef:'a',mode:'revolution',conditionsMet:true};
 const r=m.evaluateIndustrialTransition(x);assert.equal(r.lawId,'WL-SM-05-INDUSTRIAL-REVOLUTION');assert.equal(r.preserveExistingIndustryHistory,true);assert.equal(m.evaluateIndustrialTransition({...x,conditionsMet:false}).hazard,0);
});
