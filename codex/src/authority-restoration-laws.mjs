// SM10 98–110: civilizational continuity and non-compulsory restoration.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluateLiberationAuthorityReview} from './war-civilian-governance.mjs';
import {rivalAuthorityRecognition,dynastyRestorationScore,authorityAfter} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateCivilizationOccupation(x){
 const r=refs(x,['civilizationId','cityId','occupationRef','lineageRef','authorityInstitutionRef']);
 return propose('WL-SM10-CIVILIZATION-OCCUPATION',x,{...r,preserveLineage:true,automaticAuthorityExtinction:false},'propose-civilization-continuity-review',[{id:'occupation-confirmed',met:flag(x.occupied,'occupied')}]);
}
export function evaluateAuthorityRelocation(x){
 const r=refs(x,['originCityId','hostCityId','institutionId','hostDecisionRef','resourceAssessmentRef']);
 if(r.originCityId===r.hostCityId)throw new RangeError('distinct cities');
 const review=evaluateLiberationAuthorityReview(x);
 return propose('WL-SM10-AUTHORITY-RELOCATION',x,{...r,failures:review.failures,automaticTransfer:false,preserveOriginalLineage:true},'propose-authority-relocation',[{id:'liberation-review-eligible',met:review.eligible},{id:'relocation-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateRivalAuthority(x){
 const r=refs(x,['originalInstitutionId','relocatedInstitutionId','recognitionAssessmentRef']);
 if(r.originalInstitutionId===r.relocatedInstitutionId)throw new RangeError('distinct institutions');
 const recognition=rivalAuthorityRecognition(x.originalRecognition,x.relocatedRecognition);
 return propose('WL-SM10-RIVAL-AUTHORITY',x,{...r,recognition,automaticExclusiveSuccessor:false},'propose-rival-authority-review');
}
export function evaluateAuthorityReconciliation(x){
 const r=refs(x,['originalInstitutionId','relocatedInstitutionId','agreementRef','decisionRef']);
 if(r.originalInstitutionId===r.relocatedInstitutionId)throw new RangeError('distinct institutions');
 if(!['reconciliation','integration','role-sharing'].includes(x.route))throw new TypeError('route');
 return propose('WL-SM10-AUTHORITY-RECONCILIATION',x,{...r,route:x.route,preserveBothHistories:true},'propose-authority-reconciliation',[{id:'agreement-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateDynastyRestoration(x){
 const r=refs(x,['dynastyId','stateId','legitimacyRef','institutionRef','decisionRef','coefficientRef']);
 const score=dynastyRestorationScore(x.values,x.weights);
 return propose('WL-SM-10-DYNASTY-RESTORATION',x,{...r,score,automaticOldRegimeRestoration:false,preserveDynastyId:true},'propose-dynasty-restoration',[{id:'restoration-approved',met:flag(x.approved,'approved')}]);
}

// SM10 106,108: reconstruction and return are independent of restoration of a dynasty.
export function evaluateAuthorityReconstruction(x){
 const r=refs(x,['institutionId','cityId','authorityTypeRef','resourceAssessmentRef','achievementRef','coefficientRef']);
 const next=authorityAfter(x.current,x.achievement,x.loss,x.alpha,x.beta,x.years);
 const base=propose('WL-SM10-AUTHORITY-RECONSTRUCTION',x,r,'propose-authority-reconstruction');
 return {...base,current:x.current,proposedAuthority:base.eligible?next:null,automaticSovereigntyChange:false,preserveOriginalLineage:true};
}
export function evaluateAuthorityReturn(x){
 const r=refs(x,['institutionId','currentCityId','originalCityId','agreementRef','resourceAssessmentRef','decisionRef']);
 if(r.currentCityId===r.originalCityId)throw new RangeError('distinct cities');
 if(!['peaceful','post-liberation'].includes(x.route))throw new TypeError('route');
 return propose('WL-SM10-AUTHORITY-RETURN',x,{...r,route:x.route,preserveBothHistories:true,automaticExclusiveRecognition:false},'propose-authority-return',[{id:'return-conditions',met:flag(x.returnConditionsMet,'returnConditionsMet')},{id:'return-approved',met:flag(x.approved,'approved')}]);
}
