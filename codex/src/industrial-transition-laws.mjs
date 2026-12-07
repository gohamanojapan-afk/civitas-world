// SM05 13,24,26,31–33,44,48,51,61,63–64.
// Industrial proposals use ME diagnostics; actual stock postings belong to the transaction owner.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {firmFinancialDiagnostics,operatingProfit,industrialDependencies,constrainedIndustrialOutput,industrialInputRequirements,industrialInventoryAfter,opportunityCost} from '../../engine/src/models/sm05.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateFirmFormation(x){
 const r=refs(x,['candidateFirmId','industryId','demandRef','skillsRef','fundingRef','decisionRef']);
 const expectedProfit=operatingProfit(x.revenue,x.materials,x.wages,x.other,x.depreciation);
 return propose('WL-SM05-FIRM-FORMATION',x,{...r,expectedProfit,automaticCapitalCreation:false},'propose-firm-formation',[{id:'formation-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateFirmStress(x){
 const r=refs(x,['firmId','ledgerRef','assessmentRef']);
 const diagnostics=firmFinancialDiagnostics(x.cash,x.due,x.assets,x.liabilities);
 const productionStopped=flag(x.productionStopped,'productionStopped');
 return propose('WL-SM05-FIRM-STRESS',x,{...r,...diagnostics,productionStopped,automaticLiquidation:false},'propose-firm-stress-review',[{id:'stress-present',met:diagnostics.liquidityGap>0||diagnostics.equity<0||productionStopped}]);
}
export function evaluateFirmReorganization(x){
 const r=refs(x,['firmId','decisionRef','assetLedgerRef','liabilityLedgerRef','knowledgeRef','skillsRef']);
 if(!['merger','acquisition','split','nationalization','privatization','asset-succession','liquidation'].includes(x.mode))throw new TypeError('mode');
 return propose('WL-SM05-FIRM-REORGANIZATION',x,{...r,mode:x.mode,preserveAssetHistory:true,automaticDebtCancellation:false,automaticAssetTransfer:false},'propose-firm-reorganization',[{id:'decision-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateSupplyAdaptation(x){
 const r=refs(x,['industryId','regionId','supplyAssessmentRef','inventoryRef']);
 if(!['alternative-supplier','inventory-release','production-change','domestic-production'].includes(x.mode))throw new TypeError('mode');
 if(!Array.isArray(x.inputs))throw new TypeError('inputs');
 const inputs=x.inputs.map(a=>({...a,commodityId:id(a.commodityId,'commodity')}));
 if(new Set(inputs.map(a=>a.commodityId)).size!==inputs.length)throw new RangeError('duplicate commodity');
 const output=constrainedIndustrialOutput(x.potential,x.facility,inputs);
 const required=industrialInputRequirements(output,inputs.map(a=>a.perUnit));
 const dependencies=industrialDependencies(x.dependencyValues);
 return propose('WL-SM05-SUPPLY-ADAPTATION',x,{...r,mode:x.mode,output,requirements:inputs.map((a,i)=>({commodityId:a.commodityId,quantity:required[i]})),dependencies,automaticStockPosting:false},'propose-supply-adaptation');
}
export function evaluateIndustrialStock(x){
 const r=refs(x,['facilityId','commodityId','ledgerRef']);
 const next=industrialInventoryAfter(x.stock,x.production,x.receipts,x.inputs,x.sales,x.losses);
 const base=propose('WL-SM05-INDUSTRIAL-STOCK',x,r,'propose-industrial-stock-change');
 return {...base,proposedStock:base.eligible?next:null};
}
export function evaluateIndustrialSpecialization(x){
 const r=refs(x,['regionId','industryId','tradeRef','assessmentRef']);
 const cost=opportunityCost(x.forgone,x.alternative);
 return propose('WL-SM05-SPECIALIZATION',x,{...r,opportunityCost:cost,dependencies:industrialDependencies(x.dependencyValues),automaticSpecialization:false},'propose-specialization-review');
}
export function evaluateIndustrialTransition(x){
 const r=refs(x,['regionId','industryId','technologyRef','capacityRef','demandRef','assessmentRef']);
 if(!['new-industry','revolution','decline','recovery','market-formation','center-change'].includes(x.mode))throw new TypeError('mode');
 const lawId=x.mode==='revolution'?'WL-SM-05-INDUSTRIAL-REVOLUTION':'WL-SM05-INDUSTRIAL-TRANSITION';
 return propose(lawId,x,{...r,mode:x.mode,preserveExistingIndustryHistory:true,automaticCivilizationReplacement:false},'propose-industrial-transition',[{id:'transition-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
}
