// SM-12 ordinals 13, 20–24, 79, 96, 97.
// Approval summaries: codex/approval-inventory.json. Original transcript unavailable.
// Numerical hazards are owned by ME; event selection and state writes are external.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {reactivateDiplomaticMemory,reconciledMemoryInfluence} from '../../engine/src/models/sm12.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
function proposal(name,x,evidence,effect){
 const {conditions,hazardPerYear}=x;
 return {lawId:'WL-SM-12-'+name,...describeStochasticLaw({conditions,hazardPerYear,effects:[effect]}),...evidence,committed:false};
}
export function evaluateMemoryReactivation(x){
 const evidence=refs(x,['historicalEventRef','reinterpretationRef','memoryAssessmentRef']);
 return {...proposal('MEMORY-REACTIVATION',x,evidence,'propose-memory-reactivation'),preserveHistoricalFact:true};
}
export function evaluateIdeologicalCooperation(x){
 const evidence=refs(x,['relationshipRef','affinityAssessmentRef','commonInterestRef']);
 return {...proposal('CROSS-IDEOLOGY-COOPERATION',x,evidence,'propose-diplomatic-cooperation'),sameIdeologyRequired:false};
}
export function evaluateLegitimacyCompetition(x){
 const evidence=refs(x,['relationshipRef','legitimacyAssessmentRef','competitionAssessmentRef']);
 return {...proposal('LEGITIMACY-COMPETITION',x,evidence,'propose-legitimacy-review'),automaticConflict:false};
}
export function evaluateRegimeDiplomaticChange(x){
 const evidence=refs(x,['regimeTransitionRef','policyAssessmentRef','treatyHistoryRef','debtLedgerRef','supplyNetworkRef','historicalMemoryRef']);
 return {...proposal('REGIME-DIPLOMACY',x,evidence,'propose-diplomatic-policy-change'),automaticTreatyCancellation:false,automaticDebtCancellation:false,preserveHistoricalRecords:true};
}
// No fixed crisis ladder or compelled outcome: compare externally identified stages.
export function evaluateDiplomaticReversal(x){
 const evidence=refs(x,['relationshipRef','currentStateRef','proposedStateRef','decisionAssessmentRef']);
 return {...proposal('DIPLOMATIC-REVERSAL',x,evidence,'propose-diplomatic-revision'),fixedSequence:false,automaticTransition:false};
}

// SM12 9,13–16: preserve the historical record and independent memories.
// The numerical model supplies the 0–100 memory scale and 0–1 activation.
export function assessDiplomaticMemoryChange(x){
 const base=evaluateMemoryReactivation(x);
 const prior={gratitude:x.gratitude,grievance:x.grievance};
 const candidate={gratitude:reactivateDiplomaticMemory(prior.gratitude,x.gratitudeActivation),grievance:reactivateDiplomaticMemory(prior.grievance,x.grievanceActivation)};
 return {...base,prior,proposedMemory:base.eligible?candidate:null,automaticHistoryRewrite:false};
}
export function assessReconciliationInfluence(x){
 const evidence=refs(x,['historicalEventRef','relationshipRef','reconciliationAssessmentRef']);
 const base=proposal('RECONCILIATION-INFLUENCE',x,evidence,'propose-reconciliation-influence');
 const grievanceInfluence=reconciledMemoryInfluence(x.grievance,x.reconciliation);
 return {...base,historicalGrievance:x.grievance,proposedCurrentInfluence:base.eligible?grievanceInfluence:null,preserveHistoricalFact:true,automaticHistoryRewrite:false};
}
// SM12 22: shared ideology does not preclude competition.
export function evaluateSharedIdeologyRivalry(x){
 const evidence=refs(x,['relationshipRef','sharedIdeologyRef','rivalryAssessmentRef']);
 if(typeof x.sharedIdeology!=='boolean')throw new TypeError('shared ideology evidence');
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'shared-ideology',met:x.sharedIdeology}];
 return {...proposal('SHARED-IDEOLOGY-RIVALRY',{...x,conditions},evidence,'propose-diplomatic-rivalry-review'),automaticConflict:false};
}
