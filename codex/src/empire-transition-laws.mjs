// SM11 58,63–66,102,108–115: historical continuity of political transitions.
// Proposals only; actual state/ledger/history changes remain with their owners.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {proposeReunificationIdentity,proposeProvince} from './sovereignty.mjs';
import {imperialAdministrativeLoad,reunificationCost,empireScore,empireAttributes} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function proposal(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateEmpireReform(x){
 if(!['federalization','autonomy','fiscal-reform','capital-relocation'].includes(x.reform))throw new TypeError('reform');
 const r=refs(x,['empireId','administrativeAssessmentRef','institutionalDecisionRef']);
 const load=imperialAdministrativeLoad(x.population,x.complexity,x.distance,x.capacity);
 return proposal('EMPIRE-REFORM',x,{...r,reform:x.reform,load,automaticReform:false},'propose-empire-reform');
}
export function evaluateEmpireContraction(x){
 const r=refs(x,['empireId','territoryId','decisionRef','rightsAssessmentRef','obligationsRef']);
 return proposal('EMPIRE-CONTRACTION',x,{...r,automaticDebtCancellation:false,preserveHistory:true},'propose-empire-contraction',[{id:'contraction-accepted',met:flag(x.accepted,'accepted')}]);
}
export function evaluateProvinceTransition(x){
 const r=refs(x,['cultureRef','dynastyRef','historyRef','localInstitutionRef']);
 const eligible=evaluateConditions(x.conditions).eligible&&flag(x.accepted,'accepted');
 const identity=proposeProvince({...x,accepted:eligible});
 return proposal('PROVINCE-TRANSITION',x,{...r,identity,preserveStateId:true,preserveHistory:true},'propose-province-status',[{id:'province-accepted',met:flag(x.accepted,'accepted')}]);
}
export function evaluateWorldUnification(x){
 const r=refs(x,['candidateId','coverageAssessmentRef','institutionalAssessmentRef','decisionRef']);
 if(!['state','empire','federation'].includes(x.form))throw new TypeError('form');
 return proposal('WORLD-UNIFICATION',x,{...r,form:x.form,historyContinues:true,furtherDivisionPossible:true},'propose-world-unification',[{id:'world-coverage',met:flag(x.worldCoverage,'worldCoverage')}]);
}
export function evaluateReunification(x){
 const r=refs(x,['routeRef','historicalAffinityRef','currentSupportRef','institutionalDecisionRef','lineageRef','fiscalAssessmentRef']);
 if(!['restore','new'].includes(x.regimeMode))throw new TypeError('regime mode');
 const accepted=flag(x.accepted,'accepted'),institutionalConditionsMet=flag(x.institutionalConditionsMet,'institutionalConditionsMet');
 const eligible=evaluateConditions(x.conditions).eligible&&accepted&&institutionalConditionsMet;
 const identity=proposeReunificationIdentity({...x,accepted:eligible});
 const cost=reunificationCost(x.costs);
 return proposal('REUNIFICATION-REVIEW',x,{...r,identity,cost,regimeMode:x.regimeMode,automaticRegimeRestoration:false,furtherDivisionPossible:true},'propose-reunification-review',[{id:'reunification-accepted',met:flag(x.accepted,'accepted')},{id:'institutional-conditions',met:flag(x.institutionalConditionsMet,'institutionalConditionsMet')}]);
}

// SM11 53–56: empire attributes and formation route are separate from size and centralization.
export function evaluateEmpireFormation(x){
 const r=refs(x,['candidateId','formationRouteRef','institutionalAssessmentRef','decisionRef','coefficientRef']);
 if(!['conquest','community-hegemony','dynasty','religion','finance'].includes(x.route))throw new TypeError('route');
 const attributes=empireAttributes(x.attributes);
 if(!Array.isArray(x.weights)||x.weights.length!==8)throw new RangeError('eight attribute weights');
 const score=empireScore(attributes,x.weights);
 return proposal('EMPIRE-FORMATION',x,{...r,route:x.route,attributes,score,automaticClassification:false,automaticTerritorialMerger:false},'propose-empire-formation',[{id:'formation-conditions',met:flag(x.formationConditionsMet,'formationConditionsMet')}]);
}
