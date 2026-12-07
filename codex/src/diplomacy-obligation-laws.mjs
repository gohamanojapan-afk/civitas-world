// SM-12 ordinals 42, 44, 45, 75, 81.
// Reference-based law proposals only. No treaty or ledger mutation.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function propose(name,x,keys,effect,extra={}){
 const evidence=refs(x,keys);
 return {lawId:'WL-SM-12-'+name,...describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,...extra,committed:false};
}
export function evaluateTreatyBreachConsequences(x){
 if(!['intentional','force-majeure','unresolved'].includes(x.classification))throw new TypeError('classification');
 // An unresolved assessment cannot be treated as an established breach.
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'breach-classified',met:x.classification!=='unresolved'}];
 return propose('TREATY-BREACH-REVIEW',{...x,conditions},['treatyId','complianceAssessmentRef','trustRef','memoryRef','reputationRef'],'propose-treaty-consequence-review',{classification:x.classification,automaticPenalty:false});
}
export function evaluateTreatySuccession(x){
 return propose('TREATY-SUCCESSION',x,['treatyId','transitionRef','successorRef','obligationAssessmentRef'],'propose-treaty-succession-review',{automaticCancellation:false,automaticSuccession:false});
}
export function evaluateTreatyConflict(x){
 const first=id(x.firstTreatyId,'firstTreatyId'),second=id(x.secondTreatyId,'secondTreatyId');
 if(first===second)throw new RangeError('distinct treaties required');
 return propose('TREATY-CONFLICT',x,['firstTreatyId','secondTreatyId','conflictAssessmentRef'],'propose-treaty-reconciliation',{renegotiationAllowed:true,arbitrationAllowed:true,automaticCancellation:false});
}
export function describeSupportAutonomy(x){
 return {lawId:'WL-SM-12-SUPPORT-AUTONOMY',...refs(x,['supporterId','recipientId','requestRef','recipientDecisionRef']),refusalAllowed:true,automaticCompliance:false,hazard:null,effects:[],committed:false};
}
export function describeAllianceDecision(x){
 return {lawId:'WL-SM-12-ALLIANCE-DECISION',...refs(x,['treatyId','partyId','obligationRef','independentDecisionRef']),automaticParticipation:false,hazard:null,effects:[],committed:false};
}

 // SM-12 73–76: abstract foreign support review, independent purposes and recipient decision.
export function evaluateForeignSupportReview(x){
 const evidence=refs(x,['supporterId','recipientId','supporterPurposeRef','recipientPurposeRef','supportAssessmentRef','recipientDecisionRef','requestRef','capabilityAssessmentRef','dependencyAssessmentRef','autonomyAssessmentRef']);
 if(evidence.supporterId===evidence.recipientId)throw new RangeError('distinct support parties');
 if(evidence.supporterPurposeRef===evidence.recipientPurposeRef)throw new RangeError('independent purpose records required');
 if(typeof x.recipientConsents!=='boolean')throw new TypeError('recipient consent');
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'recipient-consent',met:x.recipientConsents}];
 const autonomy=describeSupportAutonomy(evidence);
 return propose('FOREIGN-SUPPORT-REVIEW',{...x,conditions},Object.keys(evidence),'propose-foreign-support-review',{autonomy,automaticCompliance:false,automaticTransfer:false});
}
