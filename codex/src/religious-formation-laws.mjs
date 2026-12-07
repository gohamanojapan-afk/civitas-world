// SM09 3,9,31,45–47: formation and reform are independent of conversion.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluateStateReligion,laws} from './state-religion.mjs';
import {religionFormationHazard,doctrineProfile,religiousOrganizationCapacity,religiousReformPressure,schismHazard} from '../../engine/src/models/sm09.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(lawId,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
function canonical(kind,x,values,r,gates=[]){
 evaluateConditions(x.conditions);
 const factors=Object.fromEntries(laws[kind].factors.map((k,i)=>[k,values[i]]));
 return {...evaluateStateReligion(kind,{conditions:[...x.conditions,...gates],factors,hazardPerYear:x.hazardPerYear}),...r,committed:false};
}
export function evaluateReligionFormation(x){
 const r=refs(x,['candidateReligionId','socialAssessmentRef','doctrineRef','coefficientRef']);
 const hazardPerYear=religionFormationHazard(x.baseHazardPerYear,x.drivers,x.coefficients);
 return canonical('RELIGION-BIRTH',{...x,hazardPerYear},x.drivers,{...r,doctrine:doctrineProfile(x.doctrine),automaticConversion:false});
}
export function evaluateDoctrineFormation(x){
 const r=refs(x,['candidateDoctrineId','priorBeliefRef','thinkerRef','socialExperienceRef']);
 return propose('WL-SM09-DOCTRINE-FORMATION',x,{...r,doctrine:doctrineProfile(x.doctrine),automaticReligionFormation:false},'propose-doctrine-formation');
}
export function evaluateReligiousOrganization(x){
 const r=refs(x,['religionId','organizationId','communityRef','financeRef','coefficientRef']);
 const capacity=religiousOrganizationCapacity(x.values,x.exponents);
 return canonical('RELIGIOUS-ORGANIZATION',x,x.values,{...r,capacity,automaticStateAuthority:false});
}
export function evaluateReligiousReform(x){
 const r=refs(x,['religionId','organizationId','reformAssessmentRef','coefficientRef']);
 const pressure=religiousReformPressure(x.values,x.weights);
 return canonical('REFORM',x,x.values,{...r,pressure,automaticSchism:false});
}
export function evaluateReligiousSchism(x){
 const r=refs(x,['parentReligionId','candidateReligionId','reformAssessmentRef','coefficientRef']);
 if(r.parentReligionId===r.candidateReligionId)throw new RangeError('distinct religions');
 const hazardPerYear=schismHazard(x.baseHazardPerYear,x.sensitivity,x.pressure,x.acceptance,x.trust,x.threshold);
 return canonical('SCHISM',{...x,hazardPerYear},[x.pressure,x.acceptance,x.trust,x.separationCost],{...r,preserveParentIdentity:true,automaticPopulationTransfer:false},[{id:'schism-conditions',met:flag(x.schismConditionsMet,'schismConditionsMet')}]);
}
