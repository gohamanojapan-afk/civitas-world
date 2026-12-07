// SM10 91–97: exile proposals, distinct dynasty/government identities.
// Approved summaries; no movement, asset transfer or government creation here.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {exileRetainedResources,exileDestinationScore,exileSupportProfile} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateDynastyExile(x){
 const r=refs(x,['dynastyId','originId','destinationId','decisionRef','resourceLedgerRef']);
 if(r.originId===r.destinationId)throw new RangeError('distinct locations');
 if(!['state-collapse','revolution','succession-war'].includes(x.cause))throw new TypeError('cause');
 if(!Array.isArray(x.resources))throw new TypeError('resources');
 const seen=new Set();
 const records=x.resources.map(a=>{
 const resourceId=id(a.resourceId,'resource');
 if(seen.has(resourceId))throw new RangeError('duplicate resource');
 seen.add(resourceId);
 if(typeof a.movable!=='boolean')throw new TypeError('movable');
 if(['land','palace','holy-site'].includes(a.kind)&&a.movable)throw new RangeError('immovable resource');
 return {...a,resourceId};
 });
 const retained=exileRetainedResources(records.map(a=>a.stock),records.map(a=>a.retention),records.map(a=>a.movable));
 return propose('WL-SM-10-DYNASTY-EXILE',x,{...r,cause:x.cause,resources:records.map((a,i)=>({resourceId:a.resourceId,retained:retained[i]})),preserveDynastyId:true,automaticGovernmentFormation:false},'propose-dynasty-exile');
}
export function evaluateExileDestination(x){
 const r=refs(x,['dynastyId','assessmentRef','coefficientRef']);
 if(!Array.isArray(x.candidates)||!x.candidates.length)throw new RangeError('destination candidates');
 const seen=new Set();
 const candidates=x.candidates.map(c=>{
 const destinationId=id(c.destinationId,'destination');
 if(seen.has(destinationId))throw new RangeError('duplicate destination');
 seen.add(destinationId);
 return {destinationId,score:exileDestinationScore(c.values,x.weights)};
 });
 return propose('WL-SM10-EXILE-DESTINATION',x,{...r,candidates,selectedDestinationId:null},'propose-exile-destination-review');
}
export function evaluateExileGovernment(x){
 const r=refs(x,['dynastyId','governmentId','hostId','institutionRef','recognitionRef']);
 if(r.dynastyId===r.governmentId)throw new RangeError('distinct identities');
 if(typeof x.approved!=='boolean')throw new TypeError('approved');
 return propose('WL-SM10-EXILE-GOVERNMENT',x,{...r,automaticStateRecognition:false},'propose-exile-government',[{id:'government-approved',met:x.approved}]);
}
export function evaluateExileSupport(x){
 const r=refs(x,['dynastyId','supporterId','supportAssessmentRef','autonomyAssessmentRef']);
 const profile=exileSupportProfile(x.support,x.autonomy);
 return propose('WL-SM10-EXILE-SUPPORT',x,{...r,profile,automaticTransfer:false,automaticCompliance:false},'propose-exile-support-review');
}
