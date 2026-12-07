// SM11 45,48–52: independent national identification and ethnicity.
// Existing ME model supplies the calculation; caller supplies approved coefficient values.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {nationalIdentityAfter,communityStability} from '../../engine/src/models/sm11.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
export function evaluateNationalIdentityChange(x){
 const communityId=id(x.communityId,'community'),populationRef=id(x.populationRef,'population'),coefficientRef=id(x.coefficientRef,'coefficients');
 const proposed=nationalIdentityAfter(x.current,x.contact,x.trust,x.discrimination,x.alpha,x.beta,x.years);
 evaluateConditions(x.conditions);
 const base=describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-national-identity-change']});
 return {lawId:'WL-SM11-NATIONAL-IDENTITY-CHANGE',...base,communityId,populationRef,coefficientRef,current:x.current,proposedIdentity:base.eligible?proposed:null,automaticEthnicFusion:false,committed:false};
}
export function evaluateEthnogenesisReferral(x){
 const communityId=id(x.communityId,'community'),contactHistoryRef=id(x.contactHistoryRef,'contact history'),assessmentRef=id(x.assessmentRef,'assessment');
 if(typeof x.longTermSharedLife!=='boolean')throw new TypeError('long-term shared life assessment');
 evaluateConditions(x.conditions);
 const conditions=[...x.conditions,{id:'long-term-shared-life',met:x.longTermSharedLife}];
 return {lawId:'WL-SM11-ETHNOGENESIS-REFERRAL',...describeStochasticLaw({conditions,hazardPerYear:x.hazardPerYear,effects:['propose-ethnogenesis-review']}),communityId,contactHistoryRef,assessmentRef,owner:'SM-03',automaticEthnicFusion:false,committed:false};
}

// SM11 48: ethnicity composition does not determine political stability.
export function evaluatePluralCommunity(x){
 const communityId=id(x.communityId,'community'),populationRef=id(x.populationRef,'population'),coefficientRef=id(x.coefficientRef,'coefficients');
 if(!Array.isArray(x.ethnicGroups)||!x.ethnicGroups.length)throw new TypeError('groups');
 const seen=new Set();
 const ethnicGroups=x.ethnicGroups.map(g=>{
 const groupId=id(g.groupId,'group');
 if(seen.has(groupId)||!Number.isSafeInteger(g.population)||g.population<0)throw new RangeError('group record');
 seen.add(groupId);return {groupId,population:g.population};
 });
 const stability=communityStability(x.stabilityAxes,x.weights);
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM11-PLURAL-COMMUNITY',...describeStochasticLaw({conditions:x.conditions,hazardPerYear:x.hazardPerYear,effects:['propose-plural-community-review']}),communityId,populationRef,coefficientRef,ethnicGroups,stability,automaticEthnicFusion:false,automaticInstability:false,committed:false};
}
