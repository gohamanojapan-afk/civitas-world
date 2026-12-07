// SM-12 rows 51–60. Approved summary: codex/approval-inventory.json.
// Abstract proposals only: no resource allocation, payment or diplomatic state mutation.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {acceptableNegotiationOptions,treatyUtility} from '../../engine/src/models/sm12.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const distinct=(a,b)=>{if(a===b)throw new RangeError('distinct parties required')};
const list=(v,k)=>{if(!Array.isArray(v))throw new TypeError(k);const a=v.map(x=>id(x,k));if(new Set(a).size!==a.length)throw new RangeError('duplicate '+k);return a};
function propose(name,x,evidence,effect,extra={},gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM-12-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,...extra,committed:false};
}
export function evaluateEconomicRestrictionReview(x){
 const r=refs(x,['issuerId','affectedPartyId','policyRef','issuerImpactRef','recipientImpactRef']);
 distinct(r.issuerId,r.affectedPartyId);
 const thirdPartyImpactRefs=list(x.thirdPartyImpactRefs,'thirdPartyImpactRefs');
 return propose('ECONOMIC-RESTRICTION-REVIEW',x,{...r,thirdPartyImpactRefs},'propose-economic-policy-review',{automaticImplementation:false});
}
export function evaluateEconomicAdaptation(x){
 return propose('ECONOMIC-ADAPTATION',x,refs(x,['partyId','restrictionRef','alternativeSupplyRef','domesticProductionRef','alternativeFinanceRef']),'propose-economic-adaptation',{automaticResourceCreation:false});
}
export function evaluateEconomicAid(x){
 const r=refs(x,['donorId','recipientId','aidAssessmentRef','resourceLedgerRef','financeLedgerRef','recipientDecisionRef']);
 distinct(r.donorId,r.recipientId);
 if(!['food','fiscal','technology','infrastructure'].includes(x.kind))throw new TypeError('aid kind');
 return propose('ECONOMIC-AID',x,r,'propose-economic-aid',{kind:x.kind,automaticTransfer:false,automaticCompliance:false});
}
export function evaluateLoanDiplomacy(x){
 const r=refs(x,['creditorId','debtorId','debtLedgerRef','influenceAssessmentRef','debtorDecisionRef']);
 distinct(r.creditorId,r.debtorId);
 return propose('LOAN-DIPLOMACY',x,r,'propose-loan-diplomacy-review',{automaticPoliticalCompliance:false});
}
export function evaluateDependencyExit(x){
 return propose('DEPENDENCY-EXIT',x,refs(x,['partyId','dependencyAssessmentRef','alternativeAssessmentRef','decisionRef']),'propose-dependency-exit',{automaticPoliticalCompliance:false,automaticExit:false});
}
export function evaluateDiplomaticNegotiation(x){
 const parties=list(x.parties,'parties');
 if(parties.length<2||!Array.isArray(x.reservations)||x.reservations.length!==parties.length||!Array.isArray(x.options))throw new RangeError('aligned negotiating parties required');
 const optionIds=list(x.options.map(o=>o.id),'option IDs');
 const acceptable=acceptableNegotiationOptions(x.options,x.reservations).map(o=>o.id);
 return propose('NEGOTIATION',x,{parties,optionIds,acceptableOptionIds:acceptable,...refs(x,['negotiationId','utilityAssessmentRef'])},'propose-negotiation-agreement',{selectedOptionId:null,automaticAgreement:false},[{id:'mutually-acceptable-option',met:acceptable.length>0}]);
}

// SM12 39,60: treaty utility is calculated by the existing numerical model.
// Options carry benefit, cost and risk for each participant in the same utility units.
export function evaluateTreatyNegotiation(x){
 const parties=list(x.parties,'parties');
 if(!Array.isArray(x.options))throw new TypeError('options');
 const options=x.options.map(o=>{
  if(!Array.isArray(o.assessments)||o.assessments.length!==parties.length)throw new RangeError('aligned assessments');
  const utilities=o.assessments.map((a,i)=>{
   if(a.partyId!==parties[i])throw new RangeError('assessment party mismatch');
   return treatyUtility(a.benefit,a.cost,a.risk);
  });
  return {id:o.id,utilities};
 });
 const result=evaluateDiplomaticNegotiation({...x,parties,options});
 return {...result,lawId:'WL-SM-12-TREATY-NEGOTIATION',treatyProposalRef:id(x.treatyProposalRef,'treatyProposalRef'),optionUtilities:options,automaticRatification:false};
}
