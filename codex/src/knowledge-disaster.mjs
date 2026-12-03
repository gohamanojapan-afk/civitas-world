import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
const sources={'SM-15':['0584','669f3280c882f4728d94f2bb10a98a31bcb8374a'],'SM-16':['0586','093fcbebef2a87f81f8b300cb04563f2c3f303c7'],'SM-18':['0590','c85b7a5b7e05aba1338530e1f7f0871dbd683059']};
const rows=[["SM-15","DISCOVERY",15,[31,34],["knowledge","researcherAbility","equipment","resources","demand","interdisciplinaryExchange"],"propose-discovery"],["SM-15","ACADEMIC-INSTITUTION",9,[19],[],"propose-academic-institution"],["SM-15","KNOWLEDGE-REDISCOVERY",33,[70],["documents","translation","researchExchange","educationRecovery"],"propose-knowledge-rediscovery"],["SM-16","DISASTER",30,[67,69,70],[],"propose-natural-disaster"],["SM-18","HISTORICAL-REDISCOVERY",19,[81],[],"propose-historical-evidence-discovery"]];
export const laws=Object.freeze(Object.fromEntries(rows.map(([model,id,section,ordinals,factors,effect])=>[id,Object.freeze({id:'WL-'+model+'-'+id,source:Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/'+sources[model][0]+'-assistant.txt',blob:sources[model][1],section}),ordinals:Object.freeze(ordinals),factors:Object.freeze(factors),effect})])));
export const disasterTypes=Object.freeze(['earthquake','volcano','flood','drought','storm','tsunami','wildfire','temperature-extreme']);
export const institutionTypes=Object.freeze(['religious','court','private-school','university','state-research','corporate','medical','international']);
export function evaluateKnowledgeDisaster(id,input){
 const law=Object.hasOwn(laws,id)?laws[id]:null;
 if(!law||!input||!input.factors||!Array.isArray(input.conditions))throw new TypeError('invalid input');
 for(const k of law.factors)if(!Number.isFinite(input.factors[k]))throw new TypeError('invalid factor '+k);
 const extra={};
 if(id==='DISASTER'){if(!disasterTypes.includes(input.kind)||typeof input.regionId!=='string'||!input.regionId)throw new TypeError('invalid disaster');Object.assign(extra,{kind:input.kind,regionId:input.regionId});}
 if(id==='ACADEMIC-INSTITUTION'){if(!institutionTypes.includes(input.kind))throw new TypeError('invalid institution');extra.kind=input.kind;}
 if(['DISCOVERY','DISASTER'].includes(id))return {lawId:law.id,...describeStochasticLaw({conditions:input.conditions,hazardPerYear:input.hazardPerYear,effects:[law.effect]}),...extra};
 const result=evaluateConditions(input.conditions);
 return {lawId:law.id,...result,hazard:null,effects:result.eligible?[law.effect]:[],...extra};
}
