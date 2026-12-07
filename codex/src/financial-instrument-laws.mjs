// SM06 36,41,55–57,83: explicit financial instruments and obligations.
// No transaction posting, automatic debt forgiveness, or newly defined pricing coefficients.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {debtResponse} from './finance-laws.mjs';
import {bondPresentValue} from '../../engine/src/models/sm06.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
const amount=(v,k)=>{if(typeof v!=='bigint'||v<0n)throw new RangeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM06-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateBondIssuance(x){
 const r=refs(x,['issuerId','bondId','currencyId','fundingDecisionRef','ledgerRef']);
 const presentValue=bondPresentValue(x.coupons,x.face,x.yieldRate);
 return propose('BOND-ISSUANCE',x,{...r,presentValue,automaticDebtCreation:false},'propose-bond-issuance',[{id:'issuance-approved',met:flag(x.approved,'approved')},{id:'positive-face',met:x.face>0}]);
}
export function assessDebtRestructuring(x){
 const r=refs(x,['debtId','debtorId','creditorId','currencyId','ledgerRef','decisionRef']);
 if(r.debtorId===r.creditorId)throw new RangeError('distinct parties');
 const outstanding=amount(x.outstanding,'outstanding'),repaid=amount(x.repaid,'repaid'),forgiven=amount(x.forgiven,'forgiven');
 if(repaid+forgiven>outstanding)throw new RangeError('unbalanced debt');
 if(x.kind==='deferral'&&forgiven!==0n)throw new RangeError('deferral cannot forgive debt');
 if(x.kind==='default'&&(repaid!==0n||forgiven!==0n))throw new RangeError('default is not settlement');
 const decision=debtResponse(x);
 return {...decision,...r,proposedOutstanding:decision.eligible?outstanding-repaid-forgiven:null,matchingCreditorClaimReduction:decision.eligible?repaid+forgiven:0n,automaticLedgerPosting:false,committed:false};
}
export function evaluateRiskInstrumentFormation(x){
 const r=refs(x,['marketId','instrumentId','underlyingRef','settlementRuleRef','counterpartyRiskRef']);
 if(!['commodity-market','future','option','insurance'].includes(x.kind))throw new TypeError('kind');
 return propose('RISK-INSTRUMENT-FORMATION',x,{...r,kind:x.kind,automaticTrade:false,automaticRiskElimination:false},'propose-risk-instrument-formation',[{id:'institutional-conditions',met:flag(x.conditionsMet,'conditionsMet')}]);
}
export function evaluateInsuranceClaim(x){
 const r=refs(x,['policyId','claimId','insurerId','insuredId','currencyId','ledgerRef']);
 const requested=amount(x.requested,'requested'),limit=amount(x.remainingCoverage,'coverage'),liquidAssets=amount(x.liquidAssets,'liquidity');
 const covered=requested<limit?requested:limit;
 const payable=covered<liquidAssets?covered:liquidAssets;
 const base=propose('INSURANCE-CLAIM',x,{...r,covered,liquidityShortfall:covered-payable,automaticPayment:false},'propose-insurance-claim',[{id:'claim-approved',met:flag(x.approved,'approved')},{id:'covered-loss',met:covered>0n}]);
 return {...base,proposedPayment:base.eligible?payable:0n};
}
