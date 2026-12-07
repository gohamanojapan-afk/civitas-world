// SM09 23,63: primary affiliation and public expression are separate.
import {describeStochasticLaw} from './contract.mjs';
import {integerAffiliations,religiousExpressionTransfer,faithStrengthAfter,religiousPolicyProfile} from '../../engine/src/models/sm09.mjs';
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

// SM09 57,59,62–63,67–68: public expression, policy and actual faith remain distinct.
export function evaluateReligiousExpression(x){
 const groupId=id(x.groupId,'group'),religionId=id(x.religionId,'religion'),assessmentRef=id(x.assessmentRef,'assessment');
 const args=[x.publicCount,x.privateCount,x.toPrivate,x.toPublic];
 if(!args.every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isSafeInteger(x.publicCount+x.privateCount))throw new RangeError('integer counts');
 const next=religiousExpressionTransfer(...args);
 const base=describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-religious-expression-change']});
 return {lawId:'WL-SM09-RELIGIOUS-EXPRESSION',...base,groupId,religionId,assessmentRef,proposedExpression:base.eligible?next:null,primaryAffiliationDelta:0,committed:false};
}
export function evaluateReligiousPolicy(x){
 const stateId=id(x.stateId,'state'),policyRef=id(x.policyRef,'policy'),assessmentRef=id(x.assessmentRef,'assessment');
 const profile=religiousPolicyProfile(x.legal,x.effective);
 return {lawId:'WL-SM09-RELIGIOUS-POLICY',...describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-religious-policy']}),stateId,policyRef,assessmentRef,profile,automaticConversion:false,committed:false};
}
export function evaluateFaithStrengthChange(x){
 const groupId=id(x.groupId,'group'),religionId=id(x.religionId,'religion'),driverRef=id(x.driverRef,'driver'),coefficientRef=id(x.coefficientRef,'coefficient');
 const next=faithStrengthAfter(x.current,x.target,x.halfLife,x.years);
 const base=describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-faith-strength-change']});
 return {lawId:'WL-SM09-FAITH-STRENGTH-CHANGE',...base,groupId,religionId,driverRef,coefficientRef,proposedStrength:base.eligible?next:null,automaticSecularization:false,automaticAffiliationChange:false,committed:false};
}
