// SM-13 D35–36. Abstract simulation evidence; no outcome selection or state writes.
// Source: codex/approval-inventory.json, SM-13 ordinals 35–36.
const id=(v,name)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(name);return v};
const result=(name,data)=>({lawId:'WL-SM13-'+name,hazard:null,...data,effects:[],committed:false});
export function describeOutcomeUncertainty(x){
 return result('OUTCOME-UNCERTAINTY',{warId:id(x.warId,'warId'),assessmentRef:id(x.assessmentRef,'assessmentRef'),automaticOutcome:false,outcome:null});
}
export function describeInformationSeparation(x){
 const actualRef=id(x.actualRef,'actualRef'),estimatedRef=id(x.estimatedRef,'estimatedRef');
 if(actualRef===estimatedRef)throw new RangeError('actual and estimated evidence must be distinct');
 return result('INFORMATION-SEPARATION',{warId:id(x.warId,'warId'),actualRef,estimatedRef,observerId:id(x.observerId,'observerId'),estimateVerified:false});
}
