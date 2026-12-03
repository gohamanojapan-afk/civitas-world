import {describeStochasticLaw} from './contract.mjs';
const source=Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/0570-assistant.txt',blob:'9cc3d0d7bf22609fef83d90b5b236dad7e49d2ab'});
const rows=[["IDEA-BIRTH",3,[4,5,6],["socialProblems","knowledge","creativity","exchange","speechEnvironment","socialDemand"],["propose-new-idea"]],["IDEA-DERIVATION",4,[8,10,11],["socialDemand","originality"],["propose-derived-idea","preserve-parent-idea"]],["IDEA-FUSION",5,[9],["originality"],["propose-fused-idea","preserve-parent-ideas"]],["PARTY-MERGER",24,[64,65],["affinity","policyBenefit","commonCompetitor","finances","leaderRelations"],["propose-party-merger","preserve-predecessor-factions"]],["PARTY-SPLIT",24,[66],["ideologicalConflict","personnelConflict","interestConflict"],["propose-party-split"]],["MONARCHY-RESTORATION",33,[102],["dynasticSupport","governmentDissatisfaction","stabilityExpectation","religiousRecognition"],["propose-monarchy-restoration"]]];
export const socialLaws=Object.freeze(Object.fromEntries(rows.map(([id,section,ordinals,factors,effects])=>[id,Object.freeze({id:'WL-SM08-'+id,source,section,ordinals:Object.freeze(ordinals),factors:Object.freeze(factors),effects:Object.freeze(effects)})])));
export function evaluateSocialLaw(id,input){
 const law=Object.hasOwn(socialLaws,id)?socialLaws[id]:null;
 if(!law||!input||!input.factors) throw new TypeError('unknown law or missing input');
 for(const key of law.factors) if(!Number.isFinite(input.factors[key])) throw new TypeError('invalid factor '+key);
 const conditions=[...input.conditions];
 if(['IDEA-DERIVATION','IDEA-FUSION','PARTY-MERGER'].includes(id)){
  if(!Array.isArray(input.parentIds)||input.parentIds.some(x=>typeof x!=='string'||!x)||new Set(input.parentIds).size!==input.parentIds.length) throw new TypeError('invalid parent ids');
  conditions.push({id:'distinct-parent-entities',met:input.parentIds.length>=(id==='IDEA-DERIVATION'?1:2)});
 }
 return {lawId:law.id,...describeStochasticLaw({conditions,hazardPerYear:input.hazardPerYear,effects:law.effects})};
}
