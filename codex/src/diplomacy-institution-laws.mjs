// SM-12 rows 65–71, 77–80, 83–84. Approval inventory summaries.
// Abstract institutional and historical change proposals; no state mutation.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const parties=v=>{if(!Array.isArray(v))throw new TypeError('parties');const a=v.map(x=>id(x,'party'));if(new Set(a).size!==a.length)throw new RangeError('duplicate parties');return a};
function propose(name,x,evidence,effect,extra={},gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM-12-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...evidence,...extra,committed:false};
}
export function evaluateInternationalInstitution(x){
 const members=parties(x.members);
 return propose('INTERNATIONAL-INSTITUTION',x,{members,...refs(x,['sharedIssueRef','cooperationAssessmentRef','foundingDecisionRef'])},'propose-international-institution',{automaticMembership:false},[{id:'multiple-participants',met:members.length>=2}]);
}
export function evaluateInternationalNorm(x){
 return propose('INTERNATIONAL-NORM',x,refs(x,['normProposalRef','agreementRef','existenceAssessmentRef','bindingAssessmentRef','complianceAssessmentRef']),'propose-international-norm',{automaticBinding:false,automaticCompliance:false});
}
export function evaluateInternationalOrderChange(x){
 const domain=id(x.domain,'domain');
 if(!['military','economic','financial','academic','religious','authority'].includes(domain))throw new TypeError('domain');
 const priorCenters=parties(x.priorCenters),proposedCenters=parties(x.proposedCenters);
 return propose('INTERNATIONAL-ORDER-CHANGE',x,{domain,priorCenters,proposedCenters,...refs(x,['influenceAssessmentRef','historicalOrderRef'])},'propose-international-order-review',{fixedPoleCount:false,automaticHegemony:false});
}
export function evaluateDiplomaticCrisis(x){
 const r=refs(x,['firstPartyId','secondPartyId','incidentRef','responsibilityAssessmentRef','crisisAssessmentRef']);
 if(r.firstPartyId===r.secondPartyId)throw new RangeError('distinct parties');
 return propose('DIPLOMATIC-CRISIS',x,r,'propose-diplomatic-crisis-review',{automaticEscalation:false});
}
export function evaluateCrisisSpillover(x){
 const r=refs(x,['crisisId','thirdPartyId','allianceRef','dependencyRef','authorityRef','historyRef','exposureAssessmentRef']);
 const originalParties=parties(x.originalParties);
 if(originalParties.length<2||originalParties.includes(r.thirdPartyId))throw new RangeError('third party identity');
 return propose('CRISIS-SPILLOVER',x,{...r,originalParties},'propose-third-party-diplomatic-review',{automaticParticipation:false});
}
export function evaluateColdWarTermination(x){
 return propose('COLD-WAR-TERMINATION',x,refs(x,['coldWarId','regimeAssessmentRef','economicAssessmentRef','reconciliationAssessmentRef','terminationDecisionRef']),'propose-cold-war-termination',{preserveHistoricalRecords:true,automaticTermination:false});
}
export function evaluateNewRivalry(x){
 const r=refs(x,['previousConflictId','previousTerminationRef','newRelationshipRef','newRivalryAssessmentRef']);
 return propose('NEW-RIVALRY',x,r,'propose-new-diplomatic-rivalry',{fixedSuccessorConflict:false,automaticConflict:false});
}

// SM12 72: a cold war is a long-term international rivalry without direct war.
// Duration classification is supplied externally: no unapproved time threshold.
export function evaluateColdWarEligibility(x){
 const evidence=refs(x,['firstPartyId','secondPartyId','rivalryAssessmentRef','durationAssessmentRef','directConflictAssessmentRef']);
 if(evidence.firstPartyId===evidence.secondPartyId)throw new RangeError('distinct parties');
 for(const key of ['longTermRivalry','directWar'])if(typeof x[key]!=='boolean')throw new TypeError(key);
 return propose('COLD-WAR-ELIGIBILITY',x,evidence,'propose-cold-war',{automaticFormation:false},[
  {id:'long-term-rivalry',met:x.longTermRivalry},
  {id:'no-direct-war',met:!x.directWar}
 ]);
}
