// SM07 10,31,33,41,52–53,66,68–70,75,77–83.
// Proposals do not directly modify the world state.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {policyUtility,policyImplementation,governanceProfile,cooperativeAdministration,legitimacyEvaluation} from '../../engine/src/models/sm07.mjs';
import {evaluateRegimeTransition,evaluatePoliticalMovement} from './regime-transition-laws.mjs';
import {evaluateAuthorityRecognition} from './authority-dynamics-laws.mjs';
import {evaluateReunification} from './empire-transition-laws.mjs';
import {assessStateCollapse} from './governance-laws.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM07-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateInstitutionDevelopment(x){
 const r=refs(x,['stateId','institutionId','socialAssessmentRef','institutionDecisionRef','localAdaptationRef']);
 if(!['formation','transplant'].includes(x.mode))throw new TypeError('mode');
 const sourceInstitutionId=x.mode==='transplant'?id(x.sourceInstitutionId,'source institution'):null;
 if(sourceInstitutionId===r.institutionId)throw new RangeError('distinct institutions');
 return propose('INSTITUTION-DEVELOPMENT',x,{...r,mode:x.mode,sourceInstitutionId,automaticInstitutionReplication:false},'propose-institution-development',[{id:'institution-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateInstitutionChange(x){
 return {...evaluateRegimeTransition(x),sourceModel:'SM-07',sourceOrdinals:[53,78]};
}
export function evaluateGovernanceMobilization(x){
 return {...evaluatePoliticalMovement(x),sourceModel:'SM-07',sourceOrdinals:[75]};
}
export function evaluateGovernanceAuthorityRecognition(x){
 return {...evaluateAuthorityRecognition(x),sourceModel:'SM-07',sourceOrdinals:[33]};
}
export function evaluatePolicySelection(x){
 const r=refs(x,['stateId','policyId','decisionRef','budgetRef','coefficientRef']);
 const utility=policyUtility(x.benefits,x.weights,x.cost,x.risk);
 const implementation=policyImplementation(x.budgetFulfillment,x.personnelFulfillment,x.materialFulfillment,x.administrationFulfillment);
 return propose('POLICY-SELECTION',x,{...r,utility,implementation,automaticImplementation:false},'propose-policy-selection',[{id:'policy-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateLocalGovernance(x){
 const r=refs(x,['stateId','regionId','tileId','localActorId','assessmentRef']);
 const reach=cooperativeAdministration(x.centralReach,x.localReach);
 const profile=governanceProfile(x.values);
 return propose('LOCAL-GOVERNANCE',x,{...r,reach,profile,automaticTerritorialChange:false},'propose-local-governance-review');
}
export function evaluateStateContinuity(x){
 const r=refs(x,['stateId','historyRef','institutionRef','decisionRef','financialLedgerRef']);
 if(!['revival','recovery','government-change','legitimacy-succession'].includes(x.mode))throw new TypeError('mode');
 const score=legitimacyEvaluation(x.legitimacy,x.weights);
 return propose('STATE-CONTINUITY',x,{...r,mode:x.mode,score,preserveStateId:true,automaticDebtCancellation:false,preserveHistoricalIdentity:true},'propose-state-continuity',[{id:'continuity-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateStateCollapseReview(x){
 const r=refs(x,['stateId','assessmentRef','lineageRef']);
 const review=assessStateCollapse(x);
 return propose('STATE-COLLAPSE-REVIEW',x,{...r,lost:review.lost,preserveHistoricalIdentity:true,automaticCivilizationCollapse:false},'propose-state-collapse-review',[{id:'collapse-confirmed',met:review.eligible}]);
}
export function evaluateStateReintegration(x){
 return {...evaluateReunification(x),sourceModel:'SM-07',sourceOrdinals:[69,83]};
}
