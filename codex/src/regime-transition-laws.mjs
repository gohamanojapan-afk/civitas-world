// SM08 90–110: political transitions are proposals, not automatic historical stages.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {politicalMobilization,reformUtility,powerConcentration} from '../../engine/src/models/sm07.mjs';
import {evaluateDynastyRestoration} from './authority-restoration-laws.mjs';
import {evaluateDiplomacy} from './diplomacy.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM08-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluatePoliticalMovement(x){
 const r=refs(x,['movementId','stateId','actorId','grievanceRef','coefficientRef']);
 const mobilization=politicalMobilization(x.values,x.exponents);
 return propose('POLITICAL-MOVEMENT',x,{...r,mobilization,automaticRegimeChange:false},'propose-political-movement');
}
export function evaluatePoliticalNegotiation(x){
 const r=refs(x,['stateId','movementId','agreementRef','rightsRef']);
 const utility=reformUtility(x.benefit,x.cost,x.opposition);
 return propose('POLITICAL-NEGOTIATION',x,{...r,utility,automaticReconciliation:false},'propose-political-negotiation',[{id:'agreement-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateRegimeTransition(x){
 const r=refs(x,['stateId','priorInstitutionId','candidateInstitutionId','institutionRef','decisionRef']);
 if(r.priorInstitutionId===r.candidateInstitutionId)throw new RangeError('distinct institutions');
 if(!['reform','elite-change','revolution-aftermath','democratization','communal-property','centralized-control','imperial-transition'].includes(x.route))throw new TypeError('route');
 const concentration=powerConcentration(x.powers);
 return propose('REGIME-TRANSITION',x,{...r,route:x.route,concentration,preserveStateId:true,automaticCivilWar:false,fixedHistoricalSequence:false},'propose-regime-transition',[{id:'institutional-decision',met:flag(x.approved,'approved')}]);
}
export function evaluateMonarchyRestoration(x){
 const result=evaluateDynastyRestoration(x);
 return {...result,sourceModel:'SM-08',sourceOrdinals:[102],automaticRegimeRestoration:false};
}
export function evaluatePoliticalCivilConflict(x){
 const r=refs(x,['stateId','politicalCrisisRef','conflictAssessmentRef']);
 evaluateConditions(x.conditions);
 return {...evaluateDiplomacy('WAR',{...x,conditions:[...x.conditions,{id:'separate-conflict-conditions',met:flag(x.conflictConditionsMet,'conflictConditionsMet')}]}),...r,committed:false,automaticInstitutionChange:false};
}
export function evaluatePoliticalAftermath(x){
 const r=refs(x,['stateId','movementId','historyRef','assessmentRef']);
 if(!['internal-division','counter-movement','governance-disruption','reconciliation'].includes(x.mode))throw new TypeError('mode');
 return propose('POLITICAL-AFTERMATH',x,{...r,mode:x.mode,preserveHistory:true,automaticStateCollapse:false},'propose-political-aftermath-review');
}
