const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const count=x=>{if(!Number.isSafeInteger(x)||x<0)throw new RangeError('count');return x};
export const provisionalLegacyConditions=Object.freeze({ideology:Object.freeze({share:.9,years:10}),religion:Object.freeze({share:.9,years:10}),politics:Object.freeze({share:.9}),empire:Object.freeze({share:.5}),peace:Object.freeze({years:100}),migration:Object.freeze({share:.1,years:20})});
export function evaluateLegacyCandidate(x){const c=provisionalLegacyConditions[x.kind];if(!Object.hasOwn(provisionalLegacyConditions,x.kind))throw new TypeError('kind');let met=false,share=null;
 if(x.kind==='peace'){met=count(x.warFreeYears)>=c.years}
 else if(x.kind==='migration'){if(!Array.isArray(x.personIds))throw new TypeError('personIds');const population=count(x.population);if(!population)throw new RangeError('population');share=new Set(x.personIds.map(id)).size/population;met=count(x.windowYears)===c.years&&share>=c.share}
 else {const population=count(x.population),covered=count(x.coveredPopulation);if(!population||covered>population)throw new RangeError('population');share=covered/population;met=share>=c.share&&(c.years===undefined||count(x.continuousYears)>=c.years)}
 return {lawId:'WL-SM18-LEGACY-CANDIDATE',hazard:null,kind:x.kind,subjectId:id(x.subjectId),evidenceId:id(x.evidenceId),share,provisionalConditionMet:met,automaticEstablishment:false,effects:[]}}
export function describeLegacyTragedy(x){if(!['war','epidemic','disaster','persecution'].includes(x.kind))throw new TypeError('kind');return {lawId:'WL-SM18-LEGACY-TRAGEDY',hazard:null,eventId:id(x.eventId),kind:x.kind,evidenceId:id(x.evidenceId),historicalAssessmentRequired:true,effects:[]}}
export function describeLegacyDefinition(x){return {lawId:'WL-SM18-LEGACY-DEFINITION',hazard:null,kindId:id(x.kindId),group:id(x.group),conditionRef:id(x.conditionRef),achievement:false,fixedKindLimit:false,effects:[]}}
