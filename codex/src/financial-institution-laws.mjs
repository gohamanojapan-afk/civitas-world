// SM06 25,72–73,83,87: financial institutions and continuity.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {currencyUnion,currencySplit} from './finance-laws.mjs';
import {evaluateCurrencyIntegration} from './community-institution-laws.mjs';
import {evaluateCurrencySeparation} from './post-division-laws.mjs';
import {internationalCurrencyScore} from '../../engine/src/models/sm06.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateCentralBankFormation(x){
 const r=refs(x,['currencyId','candidateBankId','settlementAssessmentRef','institutionRef','decisionRef']);
 return propose('WL-CENTRAL-BANK',x,{...r,automaticMonetaryUnion:false,automaticMoneyCreation:false},'propose-central-bank-formation',[{id:'formation-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateFinancialCrisisResponse(x){
 const r=refs(x,['economyId','crisisRef','decisionRef','fundingRef','liabilityRef']);
 if(!['fiscal','monetary','debt-restructuring','institutional-reform'].includes(x.mode))throw new TypeError('mode');
 return propose('WL-SM06-CRISIS-RESPONSE',x,{...r,mode:x.mode,automaticRecovery:false,automaticDebtCancellation:false},'propose-financial-crisis-response',[{id:'response-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateFinancialCenterChange(x){
 const r=refs(x,['regionRef','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.centers)||x.centers.length<2)throw new RangeError('multiple centers');
 const seen=new Set();
 const centers=x.centers.map(c=>{
 const centerId=id(c.centerId,'center');if(seen.has(centerId))throw new RangeError('duplicate center');seen.add(centerId);
 return {centerId,currencyId:id(c.currencyId,'currency'),currencyScore:internationalCurrencyScore(c.currencyValues,x.weights)};
 });
 return propose('WL-SM06-FINANCIAL-CENTER-CHANGE',x,{...r,centers,selectedCenterId:null,automaticCenterTransfer:false},'propose-financial-center-review');
}
export function evaluateFinancialUnion(x){
 const agreement=currencyUnion(x);
 const conditions=[...x.conditions,{id:'currency-agreement-accepted',met:agreement.eligible}];
 evaluateConditions(x.conditions);
 const result=evaluateCurrencyIntegration({...x,conditions,fiscalIntegration:x.fiscalTransfers});
 return {...result,sourceModel:'SM-06',sourceOrdinals:[72],politicalUnionRequired:false};
}
export function evaluateFinancialSplit(x){
 const decision=currencySplit(x);
 evaluateConditions(x.conditions);
 const modes={'retain-old':'retain','issue-new':'new','adopt-foreign':'foreign','remain-union':'common'};
 return {...evaluateCurrencySeparation({...x,conditions:[...x.conditions,{id:'currency-choice-accepted',met:decision.eligible}],mode:modes[decision.kind]}),sourceModel:'SM-06',sourceOrdinals:[73]};
}
