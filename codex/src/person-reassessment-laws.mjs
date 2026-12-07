// SM10 111–119: observer-specific historical interpretations, never rewrite facts.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {historicalImpactProfile} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
function propose(name,x,r,effect){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-'+name,...describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false,preserveHistoricalFacts:true};
}
export function evaluatePersonSymbolization(x){
 const personId=id(x.personId,'person'),observerId=id(x.observerId,'observer'),historicalFactRef=id(x.historicalFactRef,'fact'),interpretationRef=id(x.interpretationRef,'interpretation'),carrierRef=id(x.carrierRef,'carrier');
 if(historicalFactRef===interpretationRef)throw new RangeError('fact and interpretation separate');
 if(!['myth','hero-symbol'].includes(x.form))throw new TypeError('form');
 return propose('PERSON-SYMBOLIZATION',x,{personId,observerId,historicalFactRef,interpretationRef,carrierRef,form:x.form,automaticUniversalRecognition:false},'propose-person-symbolization');
}
export function evaluateHistoricalPersonReassessment(x){
 const personId=id(x.personId,'person'),historicalFactRef=id(x.historicalFactRef,'fact'),discoveredEvidenceRef=id(x.discoveredEvidenceRef,'evidence');
 if(!Array.isArray(x.assessments)||!x.assessments.length)throw new TypeError('assessments');
 const seen=new Set();
 const assessments=x.assessments.map(a=>{
 const observerId=id(a.observerId,'observer'),interpretationRef=id(a.interpretationRef,'interpretation');
 if(seen.has(observerId)||interpretationRef===historicalFactRef)throw new RangeError('independent observer interpretation');
 seen.add(observerId);
 return {observerId,interpretationRef,before:historicalImpactProfile(a.before),after:historicalImpactProfile(a.after)};
 });
 return propose('PERSON-HISTORICAL-REASSESSMENT',x,{personId,historicalFactRef,discoveredEvidenceRef,assessments,automaticConsensus:false},'propose-person-historical-reassessment');
}
