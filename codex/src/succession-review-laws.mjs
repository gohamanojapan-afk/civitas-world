// SM10 44–45,53: crisis is a separate proposal from conflict.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {successionScore,successionCrisisHazard} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
export function evaluateSuccessionCrisis(x){
 const officeId=id(x.officeId,'office'),institutionRef=id(x.institutionRef,'institution'),coefficientRef=id(x.coefficientRef,'coefficients');
 if(!Array.isArray(x.candidates))throw new TypeError('candidates');
 const seen=new Set();
 const candidates=x.candidates.map(c=>{
 const personId=id(c.personId,'candidate');
 if(seen.has(personId)||typeof c.legallyEligible!=='boolean')throw new RangeError('candidate record');
 seen.add(personId);
 return {personId,legallyEligible:c.legallyEligible,score:successionScore(c.values,x.weights)};
 });
 const hazardPerYear=successionCrisisHazard(x.baseHazardPerYear,x.drivers,x.coefficients);
 const base=describeStochasticLaw({conditions:x.conditions,hazardPerYear,effects:['propose-succession-crisis-review']});
 return {lawId:'WL-SM10-SUCCESSION-CRISIS-REVIEW',...base,officeId,institutionRef,coefficientRef,candidates,selectedSuccessorId:null,automaticConflict:false,committed:false};
}
export function evaluateSuccessionNegotiation(x){
 const crisisId=id(x.crisisId,'crisis'),decisionRef=id(x.decisionRef,'decision');
 if(!['abdication','joint-rule','marriage','arbitration'].includes(x.route))throw new TypeError('route');
 if(typeof x.accepted!=='boolean')throw new TypeError('accepted');
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-SUCCESSION-NEGOTIATION',...describeStochasticLaw({conditions:[...x.conditions,{id:'accepted-agreement',met:x.accepted}],hazardPerYear:x.hazardPerYear,effects:['propose-succession-agreement']}),crisisId,decisionRef,route:x.route,automaticSuccession:false,committed:false};
}

// SM10 53–54: succession crisis is not itself war or damage.
import {evaluateDiplomacy} from './diplomacy.mjs';
export function evaluateSuccessionWar(x){
 const crisisId=id(x.crisisId,'crisis'),decisionRef=id(x.decisionRef,'decision');
 if(typeof x.crisisExists!=='boolean')throw new TypeError('crisisExists');
 evaluateConditions(x.conditions);
 return {...evaluateDiplomacy('WAR',{...x,conditions:[...x.conditions,{id:'succession-crisis-exists',met:x.crisisExists}]}),crisisId,decisionRef,automaticConflict:false,committed:false};
}
export function evaluateCapitalDamageReferral(x){
 const warId=id(x.warId,'war'),capitalId=id(x.capitalId,'capital'),damageAssessmentRef=id(x.damageAssessmentRef,'damage'),administrativeAssessmentRef=id(x.administrativeAssessmentRef,'administration'),economicAssessmentRef=id(x.economicAssessmentRef,'economy');
 if(typeof x.damageConfirmed!=='boolean')throw new TypeError('damageConfirmed');
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-CAPITAL-DAMAGE-REFERRAL',...describeStochasticLaw({conditions:[...x.conditions,{id:'damage-confirmed',met:x.damageConfirmed}],hazardPerYear:x.hazardPerYear,effects:['propose-capital-damage-review']}),warId,capitalId,damageAssessmentRef,administrativeAssessmentRef,economicAssessmentRef,automaticAssetDestruction:false,committed:false};
}
