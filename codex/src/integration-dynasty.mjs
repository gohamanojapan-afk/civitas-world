import {describeStochasticLaw} from './contract.mjs';
const sources={'SM-10':['0574','7fdd8f766f63f60e740ac7983439c27ac7d650c9'],'SM-11':['0576','c26d88ebe99e175e6f3e7ecaa2a9646573f5a550']};
const rows=[["SM-11","INTEGRATION",3,[3,6],["integrationUtility"],["qualification","memberApproval","domesticRatification"],["propose-integration"]],["SM-11","EMPIRE",34,[56],[],[],["propose-empire-formation"]],["SM-11","INDEPENDENCE-MOVEMENT",42,[68,69],["grievance","identity","organization","opportunity","satisfaction","mediation"],[],["propose-independence-movement"]],["SM-11","REUNIFICATION",63,[102,108,109,110],[],[],["propose-reunification","preserve-state-lineage"]],["SM-10","SUCCESSION-CRISIS",27,[53],["candidateCompetition","factionDivision","ambiguity","mediation","trust"],[],["propose-succession-crisis"]],["SM-10","DYNASTY-EXILE",51,[91],[],[],["propose-dynasty-exile"]],["SM-10","DYNASTY-RESTORATION",60,[109,110],["legitimacy","support","organization","opportunity","economy","diplomacy"],[],["propose-dynasty-restoration"]]];
export const laws=Object.freeze(Object.fromEntries(rows.map(([model,id,section,ordinals,factors,required,effects])=>[id,Object.freeze({id:'WL-'+model+'-'+id,source:Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/'+sources[model][0]+'-assistant.txt',blob:sources[model][1],section}),ordinals:Object.freeze(ordinals),factors:Object.freeze(factors),required:Object.freeze(required),effects:Object.freeze(effects)})])));
export const integrationRoutes=Object.freeze(['defense','liberation','economic','ideological','religious','ethnic','dynastic','authority','hegemonic','conquest']);
export const reunificationRoutes=Object.freeze(['negotiation','referendum','economic','dynastic','common-threat','revolution','conquest','arbitration']);
export function evaluateIntegrationDynasty(id,input){
 const law=Object.hasOwn(laws,id)?laws[id]:null;
 if(!law||!input||!Array.isArray(input.conditions)||!input.factors)throw new TypeError('invalid input');
 for(const k of law.factors)if(!Number.isFinite(input.factors[k]))throw new TypeError('invalid factor '+k);
 const conditions=[...input.conditions];
 const mechanism=id==='INTEGRATION'?(input.mechanism??'accession'):null;
 if(id==='INTEGRATION'&&!['accession','conquest'].includes(mechanism))throw new TypeError('mechanism');
 if(mechanism==='conquest'){if(!input.routes?.includes('conquest'))throw new TypeError('conquest route required');if(typeof input.required?.occupationVerified!=='boolean')throw new TypeError('occupation verification required');conditions.push({id:'occupationVerified',met:input.required.occupationVerified});}
 for(const k of mechanism==='conquest'?[]:law.required){if(typeof input.required?.[k]!=='boolean')throw new TypeError('missing prerequisite '+k);conditions.push({id:k,met:input.required[k]});}
 if(id==='INTEGRATION'||id==='REUNIFICATION'){const allowed=id==='INTEGRATION'?integrationRoutes:reunificationRoutes;if(!Array.isArray(input.routes)||!input.routes.length||input.routes.some(x=>!allowed.includes(x))||new Set(input.routes).size!==input.routes.length)throw new TypeError('invalid routes');}
 return {lawId:law.id,...(mechanism?{mechanism}:{}),...describeStochasticLaw({conditions,hazardPerYear:input.hazardPerYear,effects:law.effects}),...(['INTEGRATION','REUNIFICATION'].includes(id)?{routes:[...input.routes]}:{})};
}
export function exileResourceMovable(kind){if(['land','palace','religious-site','holy-site'].includes(kind))return false;if(['people','financial-assets','portable-treasures','documents'].includes(kind))return null;throw new TypeError('unknown resource kind');}
