// SM07 1–5,10,17,24–26: state formation and administrative capacity.
// Formation routes and prerequisites use the existing source-referenced law registry.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluateStateReligion,laws,stateRoutes} from './state-religion.mjs';
import {stateFormationCapacity,stateFormationProbability,administrativeCapacity,administrativeDemand,administrativeReach,stateOperatingBalance} from '../../engine/src/models/sm07.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM07-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function assessStateFormation(x){
 const r=refs(x,['candidateStateId','routeId','routeRegistryRef','assessmentRef','coefficientRef']);
 if(!stateRoutes.includes(r.routeId))throw new RangeError('invalid route');
 if(x.approvedRouteIds!==undefined&&(!Array.isArray(x.approvedRouteIds)||x.approvedRouteIds.length!==stateRoutes.length||new Set(x.approvedRouteIds).size!==stateRoutes.length||x.approvedRouteIds.some(v=>!stateRoutes.includes(v))))throw new RangeError('route registry mismatch');
 const score=stateFormationCapacity(x.values,x.weights);
 const factors=Object.fromEntries(laws['STATE-FORMATION'].factors.map((key,i)=>[key,x.values[i]]));
 const gate=evaluateStateReligion('STATE-FORMATION',{factors,conditions:x.conditions,required:x.required,route:r.routeId,hazardPerYear:0});
 const probability=stateFormationProbability(score,x.base,x.sensitivity,x.threshold,x.years,gate.eligible);
 return {...r,lawId:gate.lawId,eligible:gate.eligible,unmet:gate.unmet,score,probability,years:x.years,effects:gate.effects,automaticRecognition:false,committed:false};
}
export function evaluateStateRecognition(x){
 const r=refs(x,['stateId','recognizerId','decisionRef']);
 if(r.stateId===r.recognizerId)throw new RangeError('distinct actors');
 const dimensions={established:flag(x.established,'established'),effectiveGovernance:flag(x.effectiveGovernance,'effectiveGovernance'),domesticLegitimacy:flag(x.domesticLegitimacy,'domesticLegitimacy'),internationalRecognition:flag(x.internationalRecognition,'internationalRecognition')};
 return propose('STATE-RECOGNITION',x,{...r,dimensions,automaticStateCreation:false},'propose-state-recognition-review');
}
export function evaluateAdministrativeReorganization(x){
 const r=refs(x,['stateId','regionId','assessmentRef','coefficientRef','budgetRef']);
 if(!['bureaucracy-development','administrative-collapse','administrative-recovery'].includes(x.mode))throw new TypeError('mode');
 const capacity=administrativeCapacity(x.capacity);
 const demand=administrativeDemand(x.population,x.area,x.complexity,x.demandCoefficients,x.demandExponents);
 const balance=stateOperatingBalance(x.budget);
 return propose('ADMINISTRATIVE-REORGANIZATION',x,{...r,mode:x.mode,capacity,demand,coverage:demand===0?null:capacity/demand,balance,automaticStateCollapse:false},'propose-administrative-reorganization');
}
export function evaluateCapitalRelocation(x){
 const r=refs(x,['stateId','currentCapitalId','candidateCapitalId','decisionRef','transportAssessmentRef','coefficientRef']);
 if(r.currentCapitalId===r.candidateCapitalId)throw new RangeError('distinct capitals');
 const before=administrativeReach(x.currentTravelTime,x.decayTime),after=administrativeReach(x.candidateTravelTime,x.decayTime);
 return propose('CAPITAL-RELOCATION',x,{...r,before,after,automaticTerritorialChange:false},'propose-capital-relocation',[{id:'capital-approved',met:flag(x.approved,'approved')}]);
}
