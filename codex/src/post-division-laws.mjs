// SM11 85–90,94–95: post-division economic and legitimacy assessments.
// Existing ME calculations only; no deterministic prosperity, recognition or transfer.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {postSplitSupply,competingLegitimacyProfile} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function proposal(name,x,r,effect){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-'+name,...describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateCurrencySeparation(x){
 if(!['retain','new','foreign','common'].includes(x.mode))throw new TypeError('currency mode');
 return proposal('CURRENCY-SEPARATION',x,{...refs(x,['stateId','currencyRef','liabilitiesRef','decisionRef']),mode:x.mode,automaticDebtCancellation:false},'propose-currency-separation');
}
export function evaluatePostDivisionEconomy(x){
 const r=refs(x,['stateId','supplyAssessmentRef','tradeAssessmentRef','aidAssessmentRef','investmentAssessmentRef','decisionRef']);
 const supply=postSplitSupply(x.domestic,x.trade,x.aid);
 return proposal('POST-DIVISION-ECONOMY',x,{...r,supply,automaticProsperity:false,automaticDecline:false},'propose-economic-reorganization-review');
}
export function evaluateCompetingStateClaims(x){
 const r=refs(x,['historicalStateId','claimsAssessmentRef','recognitionAssessmentRef']);
 if(!Array.isArray(x.claims)||x.claims.length<2)throw new RangeError('multiple claims');
 const seen=new Set();
 const claims=x.claims.map(c=>{
 const stateId=id(c.stateId,'stateId');
 if(seen.has(stateId))throw new RangeError('duplicate claimant');
 seen.add(stateId);
 return {stateId,legitimacy:competingLegitimacyProfile(c.values)};
 });
 return proposal('COMPETING-STATE-CLAIMS',x,{...r,claims,automaticExclusiveSuccessor:false,automaticRecognition:false},'propose-competing-claims-review');
}
