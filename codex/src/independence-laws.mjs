// SM11 68–75: movement emergence and state establishment are separate.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluateIntegrationDynasty,laws} from './integration-dynasty.mjs';
import {separationMovementHazard} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function proposal(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateIndependenceMovement(x){
 const r=refs(x,['parentStateId','regionId','movementAssessmentRef','coefficientRef']);
 const hazardPerYear=separationMovementHazard(x.baseHazardPerYear,x.drivers,x.weights);
 const factors=Object.fromEntries(laws['INDEPENDENCE-MOVEMENT'].factors.map((k,i)=>[k,x.drivers[i]]));
 return {...evaluateIntegrationDynasty('INDEPENDENCE-MOVEMENT',{conditions:x.conditions,factors,hazardPerYear}),...r,automaticIndependence:false,committed:false};
}
export function evaluateIndependenceEstablishment(x){
 const r=refs(x,['parentStateId','candidateStateId','movementId','supportAssessmentRef','viabilityAssessmentRef','decisionRef']);
 if(r.parentStateId===r.candidateStateId)throw new RangeError('distinct state identity');
 for(const k of ['movementExists','establishmentConditionsMet','decisionAccepted'])if(typeof x[k]!=='boolean')throw new TypeError(k);
 return proposal('INDEPENDENCE-ESTABLISHMENT',x,{...r,automaticRecognition:false,automaticEconomicAutonomy:false},'propose-independent-state',[
 {id:'existing-movement',met:x.movementExists},{id:'establishment-conditions',met:x.establishmentConditionsMet},{id:'accepted-decision',met:x.decisionAccepted}]);
}
export function evaluateMovementDeescalation(x){
 return proposal('MOVEMENT-DEESCALATION',x,{...refs(x,['movementId','autonomyAssessmentRef','negotiationRef','decisionRef']),automaticDissolution:false},'propose-movement-deescalation');
}
export function evaluateCentralResponse(x){
 if(!['autonomy','fiscal-reform','vote','negotiation','coercive-rule'].includes(x.response))throw new TypeError('response');
 return proposal('CENTRAL-RESPONSE',x,{...refs(x,['stateId','movementId','responseAssessmentRef','decisionRef']),response:x.response,automaticOutcome:false},'propose-central-response-review');
}
export function evaluateBoundaryReview(x){
 return proposal('BOUNDARY-REVIEW',x,{...refs(x,['candidateStateId','historicalBoundaryRef','effectiveControlRef','residentPreferenceRef','negotiationRef','rightsAssessmentRef']),automaticBoundaryChange:false},'propose-boundary-review');
}
