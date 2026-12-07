// SM11 3,6,9,17–20. Approval inventory summaries; no state writes.
// Integration utility and probability are evaluated by the existing ME model.
import {evaluateConditions,describeStochasticLaw} from './contract.mjs';
import {validateNestedMembership} from './sovereignty.mjs';
import {integrationUtility,joiningProbability,exclusiveClaimConflicts} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function propose(name,x,evidence,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,committed:false};
}
export function evaluateCommunityEntry(x){
 const r=refs(x,['memberId','communityId','routeRef','institutionalAssessmentRef','coefficientRef']);
 if(!Array.isArray(x.membershipEdges)||!Array.isArray(x.candidateClaims))throw new TypeError('candidate snapshot');
 validateNestedMembership(x.membershipEdges);
 const alreadyMember=x.membershipEdges.some(e=>e.memberId===r.memberId&&e.communityId===r.communityId);
 let acyclic=true;
 try{validateNestedMembership([...x.membershipEdges,{memberId:r.memberId,communityId:r.communityId}]);}catch(e){if(!(e instanceof RangeError)||e.message!=='membership cycle')throw e;acyclic=false}
 const conflicts=exclusiveClaimConflicts(x.candidateClaims);
 evaluateConditions(x.conditions);
 const gate=evaluateConditions([...x.conditions,{id:'new-membership',met:!alreadyMember},{id:'acyclic-membership',met:acyclic},{id:'exclusive-rights-consistent',met:conflicts.length===0}]);
 const utility=integrationUtility(x.benefits,x.benefitWeights,x.costs,x.costWeights);
 const probability=joiningProbability(utility,x.baseHazardPerYear,x.years,gate.eligible);
 return {lawId:'WL-SM11-COMMUNITY-ENTRY',...r,...gate,utility,probability,years:x.years,conflicts,effects:gate.eligible?['propose-community-entry']:[],automaticMembership:false,committed:false};
}
export function evaluateCommunityExit(x){
 const r=refs(x,['memberId','communityId','treatyRef','domesticProcedureRef','negotiationRef']);
 if(!Array.isArray(x.membershipEdges))throw new TypeError('membership snapshot');
 validateNestedMembership(x.membershipEdges);
 const member=x.membershipEdges.some(e=>e.memberId===r.memberId&&e.communityId===r.communityId);
 for(const k of ['treatyAllows','domesticProcedureMet','negotiationMet'])if(typeof x[k]!=='boolean')throw new TypeError(k);
 return propose('COMMUNITY-EXIT',x,{...r,automaticDissolution:false,automaticExit:false},'propose-community-exit',[{id:'existing-membership',met:member},{id:'treaty-procedure',met:x.treatyAllows},{id:'domestic-procedure',met:x.domesticProcedureMet},{id:'negotiation-procedure',met:x.negotiationMet}]);
}
export function evaluateIntegrationTransition(x){
 const r=refs(x,['communityId','currentStageRef','proposedStageRef','transitionAssessmentRef']);
 return propose('INTEGRATION-TRANSITION',x,{...r,fixedSequence:false,automaticTerritorialMerger:false,automaticEthnicFusion:false,automaticEconomicIntegration:false},'propose-integration-transition');
}
