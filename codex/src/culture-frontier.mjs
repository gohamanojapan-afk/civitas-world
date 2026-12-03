import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
const sources={'SM-17':['0588','9303abe2153ebad3c61be97c2782ca88630981e7'],'SM-14':['0582','8d4fde92b386cbea58d4a8709e976add950d8736'],'SM-13':['0580','d93faf1693cce3c53dce1f05fa56f63c1263aa52']};
const rows=[["SM-17","CULTURE-CREATION",5,[9,10,11],["population","education","resources","diversity","expression"],"propose-cultural-creation"],["SM-17","CULTURE-FUSION",10,[24],[],"propose-cultural-fusion"],["SM-17","CULTURE-BRANCH",11,[26],["isolation","languageChange","religiousReform","classDifference","localDevelopment"],"propose-cultural-branch"],["SM-17","CULTURE-REDISCOVERY",21,[48,49],["archaeology","documents","translation","foreignExchange"],"propose-cultural-rediscovery"],["SM-17","CULTURE-RENAISSANCE",22,[51],[],"propose-cultural-renaissance"],["SM-14","FRONTIER-AUTONOMY",40,[87],[],"propose-autonomy-record"],["SM-13","CEASEFIRE",47,[88],[],"propose-ceasefire"]];
export const laws=Object.freeze(Object.fromEntries(rows.map(([model,id,section,ordinals,factors,effect])=>[id,Object.freeze({id:'WL-'+model+'-'+id,source:Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/'+sources[model][0]+'-assistant.txt',blob:sources[model][1],section}),ordinals:Object.freeze(ordinals),factors:Object.freeze(factors),effect})])));
export function evaluateCultureFrontier(id,input){
 const law=Object.hasOwn(laws,id)?laws[id]:null;
 if(!law||!input||!input.factors||!Array.isArray(input.conditions))throw new TypeError('invalid input');
 for(const k of law.factors)if(!Number.isFinite(input.factors[k]))throw new TypeError('invalid factor '+k);
 const conditions=[...input.conditions],extra={};
 if(id==='CULTURE-FUSION'||id==='CULTURE-BRANCH'){const p=input.parentIds;if(!Array.isArray(p)||p.some(x=>typeof x!=='string'||!x)||new Set(p).size!==p.length)throw new TypeError('invalid parents');conditions.push({id:'parent-count',met:p.length>=(id==='CULTURE-FUSION'?2:1)});extra.parentIds=[...p];}
 if(id==='CEASEFIRE'){if(typeof input.warId!=='string'||!input.warId||typeof input.activeWar!=='boolean')throw new TypeError('invalid war');conditions.push({id:'active-war',met:input.activeWar});extra.warId=input.warId;}
 if(id==='FRONTIER-AUTONOMY'){if(typeof input.stableAutonomy!=='boolean')throw new TypeError('missing assessment');conditions.push({id:'stable-autonomy',met:input.stableAutonomy});}
 if(id==='CULTURE-CREATION')return {lawId:law.id,...describeStochasticLaw({conditions,hazardPerYear:input.hazardPerYear,effects:[law.effect]}),...extra};
 const result=evaluateConditions(conditions);
 return {lawId:law.id,...result,hazard:null,mode:'assessment-only',effects:result.eligible?[law.effect]:[],...extra};
}
