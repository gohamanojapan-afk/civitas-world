// SM-12 ordinals 13, 20–24, 79, 96, 97.
// Approval summaries: codex/approval-inventory.json. Original transcript unavailable.
// Numerical hazards are owned by ME; event selection and state writes are external.
import {describeStochasticLaw} from './contract.mjs';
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
