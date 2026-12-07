// SM09 23,63: primary affiliation and public expression are separate.
import {describeStochasticLaw} from './contract.mjs';
import {integerAffiliations} from '../../engine/src/models/sm09.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
export function evaluateAffiliationTransition(x){
 const groupId=id(x.groupId,'group'),populationRef=id(x.populationRef,'population'),assessmentRef=id(x.assessmentRef,'assessment');
 if(!Array.isArray(x.affiliationIds)||!x.affiliationIds.length||!Array.isArray(x.population)||x.population.length!==x.affiliationIds.length)throw new RangeError('aligned affiliation states');
 const ids=x.affiliationIds.map(v=>id(v,'affiliation'));
 if(new Set(ids).size!==ids.length||!ids.includes(id(x.unaffiliatedId,'unaffiliated')))throw new RangeError('unique states including nonaffiliation');
 const next=integerAffiliations(x.population,x.transitionRows);
 const total=x.population.reduce((a,b)=>a+b,0);
 if(next.reduce((a,b)=>a+b,0)!==total)throw new RangeError('population not conserved');
 const base=describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-affiliation-transition']});
 return {lawId:'WL-SM09-AFFILIATION-TRANSITION',...base,groupId,populationRef,assessmentRef,affiliationIds:ids,total,proposedPopulation:base.eligible?next:null,globalPopulationDelta:0,committed:false};
}
