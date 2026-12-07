import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
function finite(x,keys){for(const k of keys)if(!Number.isFinite(x[k]))throw new TypeError(k)}
function bool(x,keys){for(const k of keys)if(typeof x[k]!=='boolean')throw new TypeError(k)}
function result(id,eligible,effects,extra={}){return {lawId:'WL-SM06-'+id,eligible,hazard:null,effects:eligible?effects:[],...extra}}
export function moneyFormation(x){finite(x,['trade','barterInefficiency','trust','fiscalDemand','storeOfValue','settlementTechnology']);return {lawId:'WL-SM06-MONEY-FORMATION',...describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-money-formation']}),stateRequired:false}}
export function bankFormation(x){bool(x,['depositActivity','transferActivity','lendingActivity','assessmentMet']);return result('BANK-FORMATION',x.assessmentMet,['propose-bank-formation'],{mode:'assessment-only'})}
export function bankCrisis(x){bool(x,['liquidityShortage','insolvent','run','contagion']);return result('BANK-CRISIS',x.liquidityShortage||x.insolvent||x.run||x.contagion,['evaluate-bank-crisis-response'],{flags:{liquidityShortage:x.liquidityShortage,insolvent:x.insolvent,run:x.run,contagion:x.contagion}})}
export function fiscalCrisis(x){finite(x,['taxRevenue','spending','refinancingCapacity']);bool(x,['assessmentMet']);return result('FISCAL-CRISIS',x.assessmentMet,['evaluate-fiscal-response'])}
export function debtResponse(x){bool(x,['accepted']);if(!['default','deferral','reduction','restructuring'].includes(x.kind))throw new TypeError('kind');return result('DEBT-RESPONSE',x.accepted,['propose-debt-response'],{kind:x.kind})}
export function fiscalDependence(x){finite(x,['aid','loans','transfers']);bool(x,['assessmentMet']);return result('FISCAL-DEPENDENCE',x.assessmentMet,['evaluate-policy-influence'],{automaticSovereigntyTransfer:false})}
export function marketFormation(x){finite(x,['fundingDemand','assetTrading','institutions']);bool(x,['assessmentMet']);return result('FINANCIAL-MARKET',x.assessmentMet,['propose-financial-market'])}
export function equityFormation(x){bool(x,['jointFunding','ownershipDivision','assessmentMet']);return result('EQUITY-FORMATION',x.assessmentMet,['propose-equity-formation'],{separateRights:['ownership','voting','dividend','effectiveControl']})}
export function currencyUnion(x){bool(x,['accepted','commonCurrency','centralBank','fiscalTransfers']);return result('CURRENCY-UNION',x.accepted,['propose-currency-arrangement'],{components:{commonCurrency:x.commonCurrency,centralBank:x.centralBank,fiscalTransfers:x.fiscalTransfers},politicalUnionRequired:false})}
export function currencySplit(x){bool(x,['accepted']);if(!['retain-old','issue-new','adopt-foreign','remain-union'].includes(x.kind))throw new TypeError('kind');return result('CURRENCY-SPLIT',x.accepted,['propose-currency-choice','evaluate-liability-succession'],{kind:x.kind})}
export function financialSanction(x){bool(x,['accepted']);if(!['asset-freeze','settlement-restriction','capital-control'].includes(x.kind))throw new TypeError('kind');return result('FINANCIAL-SANCTION',x.accepted,['propose-financial-sanction','evaluate-alternative-settlement'],{kind:x.kind})}

// SM06 monetary and fiscal diagnostics; existing decisions remain separate.
import {moneyFormationHazard,currencyTrustTarget,monetaryAdjustment,bankStress,taylorRate,fiscalBalances,refinancingGap} from '../../engine/src/models/sm06.mjs';
const refId=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const evidence=(x,keys)=>Object.fromEntries(keys.map(k=>[k,refId(x[k],k)]));
export function assessMoneyFormation(x){
 const r=evidence(x,['candidateCurrencyId','assessmentRef','coefficientRef']);
 return {...moneyFormation({...x,hazardPerYear:moneyFormationHazard(x.base,x.utility,x.sensitivity,x.threshold)}),...r,committed:false};
}
export function evaluateCurrencyTrustChange(x){
 const r=evidence(x,['currencyId','assessmentRef','coefficientRef']);
 const target=currencyTrustTarget(x.scores,x.weights),next=monetaryAdjustment(x.current,target,x.years,x.halfLife);
 const base=describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-currency-trust-change']});
 return {lawId:'WL-SM06-CURRENCY-TRUST-CHANGE',...base,...r,target,proposedTrust:base.eligible?next:null,automaticCurrencyExtinction:false,committed:false};
}
export function assessBankStress(x){
 const r=evidence(x,['bankId','currencyId','ledgerRef']);
 const stress=bankStress(x.assets,x.liabilities,x.liquidAssets,x.due);
 return {...bankCrisis({...x,liquidityShortage:stress.liquidityGap>0n,insolvent:stress.insolvent}),...r,stress,automaticLiquidation:false,committed:false};
}
export function evaluateMonetaryPolicy(x){
 const r=evidence(x,['centralBankId','currencyId','decisionRef','coefficientRef']);
 if(!['policy-rate','reserve-rule','asset-purchase','emergency-lending'].includes(x.mode))throw new TypeError('mode');
 bool(x,['approved']);evaluateConditions(x.conditions);
 const candidateRate=x.mode==='policy-rate'?taylorRate(x.neutral,x.inflation,x.target,x.gap,x.alpha,x.beta):null;
 return {lawId:'WL-SM06-MONETARY-POLICY',...describeStochasticLaw({conditions:[...x.conditions,{id:'policy-approved',met:x.approved}],hazardPerYear:x.hazardPerYear,effects:['propose-monetary-policy']}),...r,mode:x.mode,candidateRate,automaticBalanceSheetChange:false,committed:false};
}
export function assessFiscalStress(x){
 const r=evidence(x,['stateId','currencyId','ledgerRef','assessmentRef']);
 const balances=fiscalBalances(x.revenue,x.primarySpending,x.interest),fundingGap=refinancingGap(x.maturing,x.interest,x.cash,x.newFunding);
 return {...fiscalCrisis({...x,spending:x.primarySpending+x.interest,refinancingCapacity:x.newFunding}),...r,balances,fundingGap,automaticDefault:false,committed:false};
}
