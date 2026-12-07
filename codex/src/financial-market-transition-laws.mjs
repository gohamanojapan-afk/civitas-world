// SM06 50–53,59,68–70,85,87. Numerical assessments are distinct from transactions.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {assetPriceAfter,discountedCashFlows,leveragedEquity,marginRestoration,purchasingPowerParity,exchangeRateAfter,foreignReserveCoverage,refinancingGap,internationalCurrencyScore,monetaryAdjustment} from '../../engine/src/models/sm06.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateAssetPriceChange(x){
 const r=refs(x,['assetId','currencyId','marketRef','coefficientRef']);
 const fairValue=discountedCashFlows(x.flows,x.terminal,x.discountRate);
 const next=assetPriceAfter(x.price,fairValue,x.order,x.momentum,x.coefficients);
 const base=propose('WL-SM06-ASSET-PRICE-CHANGE',x,{...r,fairValue,priorPrice:x.price},'propose-asset-price-change');
 return {...base,proposedPrice:base.eligible?next:null,automaticBubbleDeclaration:false,automaticCrashDeclaration:false};
}
export function evaluateMarginStress(x){
 const r=refs(x,['positionId','currencyId','ledgerRef','marginRuleRef']);
 const valuation=leveragedEquity(x.assetValue,x.debt);
 const restoration=marginRestoration(x.assetValue,x.debt,x.minimumMargin);
 const shortfall=restoration.cashRepayment>0;
 return propose('WL-SM06-MARGIN-STRESS',x,{...r,valuation,restoration,automaticSale:false},'propose-margin-stress-review',[{id:'margin-shortfall',met:shortfall}]);
}
export function evaluateForeignExchange(x){
 const r=refs(x,['domesticCurrencyId','foreignCurrencyId','marketRef','coefficientRef']);
 if(r.domesticCurrencyId===r.foreignCurrencyId)throw new RangeError('distinct currencies');
 const ppp=purchasingPowerParity(x.domesticBasket,x.foreignBasket);
 const next=exchangeRateAfter(x.rate,ppp,x.orderSignal,x.riskSignal,x.coefficients);
 const base=propose('WL-SM06-FX-CHANGE',x,{...r,ppp,priorRate:x.rate},'propose-fx-change');
 return {...base,proposedRate:base.eligible?next:null,unit:'domestic-per-foreign'};
}
export function evaluateCurrencyCrisis(x){
 const r=refs(x,['currencyId','reserveLedgerRef','assessmentRef']);
 const reserveCoverage=foreignReserveCoverage(x.reserves,x.obligations);
 const fundingGap=refinancingGap(x.maturing,x.interest,x.cash,x.newFunding);
 return propose('WL-SM-06-CURRENCY-CRISIS',x,{...r,reserveCoverage,fundingGap,automaticDevaluation:false},'propose-currency-crisis-review',[{id:'crisis-assessed',met:flag(x.assessmentMet,'assessmentMet')}]);
}
export function evaluateInternationalCurrency(x){
 const r=refs(x,['currencyRegionRef','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.currencies)||!x.currencies.length)throw new RangeError('currencies');
 const seen=new Set();
 const currencies=x.currencies.map(c=>{
 const currencyId=id(c.currencyId,'currency');if(seen.has(currencyId))throw new RangeError('duplicate currency');seen.add(currencyId);
 return {currencyId,score:internationalCurrencyScore(c.values,x.weights)};
 });
 return propose('WL-SM06-INTERNATIONAL-CURRENCY',x,{...r,currencies,automaticExclusiveReserveCurrency:false},'propose-international-currency-review');
}
export function evaluateFinancialRecovery(x){
 const r=refs(x,['economyId','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.dimensions)||!x.dimensions.length)throw new RangeError('dimensions');
 const seen=new Set();
 const values=x.dimensions.map(d=>{
 const dimensionId=id(d.dimensionId,'dimension');if(seen.has(dimensionId))throw new RangeError('duplicate dimension');seen.add(dimensionId);
 return {dimensionId,value:monetaryAdjustment(d.current,d.target,x.years,d.halfLife)};
 });
 const base=propose('WL-SM06-FINANCIAL-RECOVERY',x,r,'propose-financial-recovery');
 return {...base,proposedDimensions:base.eligible?values:null,automaticDebtCancellation:false};
}
