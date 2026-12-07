// SM10 78,80,87,90: authority grant and sanction review, no compulsory outcome.
import {evaluateConditions,describeStochasticLaw} from './contract.mjs';
import {evaluateDiplomacy} from './diplomacy.mjs';
import {authoritySanctionEffect} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
export function evaluateAuthorityGrantDecision(x){
 const issuerId=id(x.issuerId,'issuer'),recipientId=id(x.recipientId,'recipient'),decisionRef=id(x.decisionRef,'decision');
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'grant-approved',met:flag(x.approved,'approved')}];
 return {...evaluateDiplomacy('AUTHORITY-GRANT',{...x,conditions}),issuerId,recipientId,decisionRef,refusalAllowed:true,automaticTransfer:false,committed:false};
}
export function evaluateAuthoritySanctionReview(x){
 const issuerId=id(x.issuerId,'issuer'),assessmentRef=id(x.assessmentRef,'assessment');
 const effect=authoritySanctionEffect(x.factors.authority,x.factors.dependency,x.factors.thirdPartySupport,x.factors.justification);
 return {...evaluateDiplomacy('AUTHORITY-SANCTION',x),issuerId,assessmentRef,estimatedEffect:effect,automaticCompliance:false,issuerAuthorityLossPossible:true,committed:false};
}
export function evaluateAuthoritySanctionRelease(x){
 const sanctionId=id(x.sanctionId,'sanction'),decisionRef=id(x.decisionRef,'decision'),historyRef=id(x.historyRef,'history');
 if(!['succession','negotiation','reconciliation'].includes(x.route))throw new TypeError('route');
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'active-sanction',met:flag(x.active,'active')},{id:'release-approved',met:flag(x.approved,'approved')}];
 return {lawId:'WL-SM10-SANCTION-RELEASE',...describeStochasticLaw({conditions,hazardPerYear:x.hazardPerYear,effects:['propose-authority-sanction-release']}),sanctionId,decisionRef,historyRef,route:x.route,preserveHistory:true,committed:false};
}
