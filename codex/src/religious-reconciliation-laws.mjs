// SM09 53–56: syncretism, independent formation and reconciliation.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {doctrineProfile,doctrineDistance,reconciliationScore} from '../../engine/src/models/sm09.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateReligiousFusion(x){
 const r=refs(x,['firstReligionId','secondReligionId','candidateReligionId','contactAssessmentRef','identityAssessmentRef','populationRef']);
 if(new Set([r.firstReligionId,r.secondReligionId,r.candidateReligionId]).size!==3)throw new RangeError('distinct religion IDs');
 const mixed=doctrineProfile(x.doctrine);
 return propose('WL-SM-09-FUSED-RELIGION',x,{...r,doctrine:mixed,preserveParentReligions:true,automaticAffiliationChange:false},'propose-fused-religion',[{id:'distinct-doctrine',met:flag(x.distinctDoctrine,'distinctDoctrine')},{id:'community-exists',met:flag(x.communityExists,'communityExists')},{id:'self-identification',met:flag(x.selfIdentified,'selfIdentified')}]);
}
export function evaluateReligiousReconciliation(x){
 const r=refs(x,['firstReligionId','secondReligionId','agreementAssessmentRef','coefficientRef']);
 if(r.firstReligionId===r.secondReligionId)throw new RangeError('distinct religions');
 const distance=doctrineDistance(x.firstDoctrine,x.secondDoctrine,x.doctrineWeights);
 const score=reconciliationScore(distance,x.grievance,x.threat,x.trust,x.compromise,x.weights);
 return propose('WL-SM09-RELIGIOUS-RECONCILIATION',x,{...r,distance,score,automaticMerger:false},'propose-religious-reconciliation');
}
export function evaluateReligiousReunification(x){
 const r=refs(x,['firstReligionId','secondReligionId','doctrineAgreementRef','organizationAgreementRef','authorityAgreementRef','decisionRef']);
 if(r.firstReligionId===r.secondReligionId)throw new RangeError('distinct religions');
 const dimensions={doctrine:flag(x.doctrineIntegrated,'doctrineIntegrated'),organization:flag(x.organizationIntegrated,'organizationIntegrated'),authority:flag(x.authorityIntegrated,'authorityIntegrated')};
 return propose('WL-SM-09-REUNIFICATION',x,{...r,dimensions,preserveBothHistories:true,automaticCompleteMerger:false,automaticAffiliationChange:false},'propose-religious-reunification',[{id:'some-integration',met:Object.values(dimensions).some(Boolean)},{id:'approved',met:flag(x.approved,'approved')}]);
}
