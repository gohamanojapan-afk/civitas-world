// SM-12 rows 29–35, 38, 88, 90–93. Approval inventory summaries.
// No fixed diplomatic path; external ME assessment and EE selection.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const unique=v=>{if(!Array.isArray(v))throw new TypeError('parties');const a=v.map(x=>id(x,'party'));if(new Set(a).size!==a.length)throw new RangeError('duplicate parties');return a};
function propose(name,x,evidence,effect,extra={},gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM-12-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,...extra,committed:false};
}
export const diplomaticStrategies=Object.freeze(['balancing','alignment','neutrality','independent-defense','mediation','cooperation']);
export function evaluateDiplomaticStrategy(x){
 if(!diplomaticStrategies.includes(x.strategy))throw new TypeError('strategy');
 return propose('STRATEGY-REVIEW',x,refs(x,['partyId','relationshipRef','strategyAssessmentRef','decisionRef']),'propose-diplomatic-strategy-review',{strategy:x.strategy,automaticAlignment:false,fixedStrategy:false});
}
export function evaluateNeutrality(x){
 if(!['permanent','armed','non-aligned'].includes(x.policy))throw new TypeError('policy');
 return propose('NEUTRALITY',x,refs(x,['partyId','declarationRef','externalRecognitionRef','policyAssessmentRef']),'propose-neutrality-review',{policy:x.policy,automaticRecognition:false,automaticGuarantee:false});
}
export function evaluateTensionReduction(x){
 return propose('TENSION-REDUCTION',x,refs(x,['relationshipRef','limitationProposalRef','disclosureAssessmentRef','negotiationRef']),'propose-tension-reduction',{automaticAgreement:false});
}
export function evaluateMultilateralTreaty(x){
 const participants=unique(x.participants);
 return propose('MULTILATERAL-TREATY',x,{participants,...refs(x,['treatyProposalRef','termsAssessmentRef','consentAssessmentRef'])},'propose-multilateral-treaty',{automaticAccession:false},[{id:'multiple-parties',met:participants.length>=2}]);
}
export function evaluateDomesticDiplomaticUse(x){
 return propose('DOMESTIC-DIPLOMATIC-USE',x,refs(x,['partyId','diplomaticIssueRef','domesticAssessmentRef','longTermCostRef']),'propose-domestic-diplomatic-review',{automaticSupport:false});
}
export function evaluateCivilianDiplomacy(x){
 if(!['tourism','academic','commerce','marriage','pilgrimage','culture'].includes(x.channel))throw new TypeError('channel');
 return propose('CIVILIAN-DIPLOMACY',x,refs(x,['civilianRelationshipRef','governmentRelationshipRef','exchangeAssessmentRef']),'propose-civilian-exchange',{channel:x.channel,automaticGovernmentChange:false});
}
export function evaluateNonStateIncident(x){
 return propose('NONSTATE-INCIDENT',x,refs(x,['incidentId','legalSovereignId','effectiveControllerId','responsibleActorId','responsibilityAssessmentRef']),'propose-nonstate-incident-review',{automaticSovereignLiability:false});
}
