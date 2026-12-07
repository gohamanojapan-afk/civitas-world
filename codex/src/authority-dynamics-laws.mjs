// SM10 55,65,68,75–76,80,82–83: independent authority dynamics.
// Approval summaries only; no state writes and no default coefficients.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {localAutonomyAfter,authorityAfter,authorityLayers,titleValue} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateLocalAutonomy(x){
 const r=refs(x,['stateId','regionId','coefficientRef','administrativeAssessmentRef']);
 const proposed=localAutonomyAfter(x.current,x.local,x.central,x.reintegration,x.alpha,x.beta,x.years);
 const base=propose('LOCAL-AUTONOMY',x,r,'propose-local-autonomy-review');
 return {...base,proposedAutonomy:base.eligible?proposed:null,automaticIndependence:false};
}
export function evaluateAuthorityRecognition(x){
 const r=refs(x,['recognizerId','authorityHolderId','recognitionDecisionRef','authorityAssessmentRef']);
 if(r.recognizerId===r.authorityHolderId)throw new RangeError('distinct actors');
 const layers=authorityLayers(x.capacity,x.recognition,x.influence);
 return propose('AUTHORITY-RECOGNITION',x,{...r,layers,automaticPoliticalCompliance:false},'propose-authority-recognition',[{id:'recognition-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateAuthorityChange(x){
 const r=refs(x,['authorityHolderId','authorityTypeRef','achievementRef','lossAssessmentRef','coefficientRef']);
 const next=authorityAfter(x.current,x.achievement,x.loss,x.alpha,x.beta,x.years);
 const base=propose('AUTHORITY-CHANGE',x,r,'propose-authority-change');
 return {...base,current:x.current,proposedAuthority:base.eligible?next:null,automaticSovereigntyChange:false};
}
export function evaluateLaterAuthority(x){
 const r=refs(x,['originalAuthorityId','laterAuthorityId','authorityDomainRef','assessmentRef']);
 if(r.originalAuthorityId===r.laterAuthorityId)throw new RangeError('distinct authorities');
 const original=authorityLayers(x.original.capacity,x.original.recognition,x.original.influence);
 const later=authorityLayers(x.later.capacity,x.later.recognition,x.later.influence);
 return propose('LATER-AUTHORITY',x,{...r,original,later,exceedingInfluenceAxes:later.influence.map((v,i)=>v>original.influence[i]?i:null).filter(i=>i!==null),automaticReplacement:false,preserveOriginalLineage:true},'propose-later-authority-review');
}
export function evaluateTitleDilution(x){
 const r=refs(x,['titleId','issuerId','priorAssessmentRef','currentAssessmentRef','grantPolicyRef']);
 const value=a=>titleValue(a.issuer,a.recipient,a.trust,a.scarcity);
 const before=value(x.before),after=value(x.after);
 return propose('TITLE-DILUTION',x,{...r,before,after,change:after-before,automaticTitleRevocation:false},'propose-title-value-review');
}

// SM10 83,87–88: distinguish short-term appointment benefit from subsequent authority loss.
export function evaluateAppointmentAbuse(x){
 const r=refs(x,['issuerId','appointmentRef','benefitAssessmentRef','lossAssessmentRef','coefficientRef']);
 if(!Number.isFinite(x.immediateBenefit))throw new RangeError('immediate benefit');
 const next=authorityAfter(x.current,x.achievement,x.loss,x.alpha,x.beta,x.years);
 const base=propose('APPOINTMENT-ABUSE',x,r,'propose-appointment-abuse-review');
 return {...base,immediateBenefit:x.immediateBenefit,currentAuthority:x.current,proposedAuthority:base.eligible?next:null,automaticRevocation:false};
}
export function evaluateCounterAuthority(x){
 const r=refs(x,['incumbentAuthorityId','challengerAuthorityId','competitionAssessmentRef','recognitionRef','decisionRef']);
 if(r.incumbentAuthorityId===r.challengerAuthorityId)throw new RangeError('distinct authorities');
 if(!['sanction','appointment-competition'].includes(x.cause))throw new TypeError('cause');
 const incumbent=authorityLayers(x.incumbent.capacity,x.incumbent.recognition,x.incumbent.influence);
 const challenger=authorityLayers(x.challenger.capacity,x.challenger.recognition,x.challenger.influence);
 return propose('COUNTER-AUTHORITY',x,{...r,cause:x.cause,incumbent,challenger,automaticReplacement:false},'propose-counter-authority-review',[{id:'counter-authority-conditions',met:flag(x.conditionsConfirmed,'conditionsConfirmed')}]);
}
