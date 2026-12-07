// SM09 29,32,40,74,76,77: religious authority is not political control.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {religiousAuthority,religiousOrganizationCapacity} from '../../engine/src/models/sm09.mjs';
import {evaluateOfficeAppointment} from './office-transition-laws.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM09-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateReligiousHegemony(x){
 const r=refs(x,['regionId','populationRef','coefficientRef']);
 if(!Array.isArray(x.candidates)||x.candidates.length<2)throw new RangeError('candidates');
 const seen=new Set();
 const candidates=x.candidates.map(c=>{
 const religionId=id(c.religionId,'religion');if(seen.has(religionId)||!Number.isSafeInteger(c.population)||c.population<0)throw new RangeError('candidate');
 seen.add(religionId);
 return {religionId,population:c.population,capacity:religiousOrganizationCapacity(c.capacityAxes,x.capacityExponents),authority:religiousAuthority(c.authorityAxes,x.authorityWeights)};
 });
 return propose('RELIGIOUS-HEGEMONY',x,{...r,candidates,selectedReligionId:null,automaticStateReligion:false},'propose-religious-hegemony-review');
}
export function evaluateInternationalReligiousOrganization(x){
 const r=refs(x,['organizationId','religionId','activityRef']);
 if(!Array.isArray(x.jurisdictions)||x.jurisdictions.length<2)throw new RangeError('jurisdictions');
 const seen=new Set();
 const jurisdictions=x.jurisdictions.map(j=>{
 const stateId=id(j.stateId,'state');if(seen.has(stateId))throw new RangeError('duplicate state');seen.add(stateId);
 return {stateId,activityPermitted:flag(j.activityPermitted,'activityPermitted')};
 });
 return propose('INTERNATIONAL-RELIGIOUS-ORGANIZATION',x,{...r,jurisdictions,automaticStateAuthority:false},'propose-international-religious-activity',[{id:'cross-border-permission',met:jurisdictions.filter(j=>j.activityPermitted).length>=2}]);
}
export function evaluateClergyAppointment(x){
 const religionId=id(x.religionId,'religion'),clergyInstitutionRef=id(x.clergyInstitutionRef,'institution');
 return {...evaluateOfficeAppointment(x),religionId,clergyInstitutionRef,sourceModel:'SM-09',sourceOrdinals:[40],automaticReligiousAuthority:false};
}
export function evaluateReligiousAuthorityCompetition(x){
 const r=refs(x,['religionId','incumbentId','challengerId','recognitionRef','coefficientRef']);
 if(r.incumbentId===r.challengerId)throw new RangeError('distinct leaders');
 const incumbent=religiousAuthority(x.incumbentAxes,x.weights),challenger=religiousAuthority(x.challengerAxes,x.weights);
 return propose('RELIGIOUS-AUTHORITY-COMPETITION',x,{...r,incumbent,challenger,challengerExceeds:challenger>incumbent,automaticSchism:false,automaticReplacement:false},'propose-religious-authority-review');
}
export function evaluateReligiousRecognition(x){
 const r=refs(x,['recognizerId','authorityHolderId','religionId','decisionRef']);
 if(!['state','religious-organization','clergy','person'].includes(x.recognizerType))throw new TypeError('recognizerType');
 return propose('RELIGIOUS-RECOGNITION',x,{...r,recognizerType:x.recognizerType,automaticConversion:false,automaticPoliticalCompliance:false},'propose-religious-recognition',[{id:'recognition-approved',met:flag(x.approved,'approved')}]);
}
