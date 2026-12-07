// SM08 68,70–74,89–99: political transitions preserve identity and distinguish events.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {evaluateRevolution} from './political.mjs';
import {foreignPartySupportProfile,revolutionHazard,unresolvedPoliticalPressure,politicalOutcomeProbabilities} from '../../engine/src/models/sm08.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM08-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateCoalitionDissolution(x){
 const r=refs(x,['coalitionId','policyAssessmentRef','trustAssessmentRef','powerAllocationRef','decisionRef']);
 return propose('COALITION-DISSOLUTION',x,{...r,automaticPartyDissolution:false},'propose-coalition-dissolution',[{id:'dissolution-approved',met:flag(x.approved,'approved')}]);
}
export function evaluatePartyContinuity(x){
 const r=refs(x,['partyId','archiveRef','organizationRef','financialLedgerRef','assessmentRef']);
 if(!['dormancy','revival','dissolution','suppression-review'].includes(x.mode))throw new TypeError('mode');
 if(x.members===undefined&&x.supporters===undefined||x.members!==undefined&&(!Number.isSafeInteger(x.members)||x.members<0)||x.supporters!==undefined&&(!Number.isSafeInteger(x.supporters)||x.supporters<0))throw new RangeError('members or supporters');
 return propose('PARTY-CONTINUITY',x,{...r,mode:x.mode,members:x.members??null,...(x.supporters===undefined?{}:{supporters:x.supporters}),preservePartyId:true,preserveHistory:true,automaticSupportLoss:false},'propose-party-continuity-review');
}
export function evaluateForeignPartySupport(x){
 const r=refs(x,['partyId','supporterId','supportLedgerRef','decisionRef']);
 const profile=foreignPartySupportProfile(x.organizationGain,x.policyInfluence);
 return propose('FOREIGN-PARTY-SUPPORT',x,{...r,profile,automaticCompliance:false,automaticTransfer:false},'propose-foreign-party-support-review',[{id:'support-accepted',met:flag(x.accepted,'accepted')}]);
}
export function evaluatePoliticalPressure(x){
 const r=refs(x,['movementId','assessmentRef']);
 const pressure=unresolvedPoliticalPressure(x.mobilization,x.reform);
 return propose('POLITICAL-PRESSURE',x,{...r,pressure,automaticRevolution:false},'propose-political-pressure-review');
}
export function assessRevolution(x){
 const r=refs(x,['stateId','assessmentRef','coefficientRef']);
 const hazardPerYear=revolutionHazard(x.base,x.sensitivity,x.revolutionUtility,x.statusQuoUtility);
 return {...evaluateRevolution({...x,hazardPerYear}),...r,automaticCivilWar:false,committed:false};
}
export function evaluatePoliticalCompetition(x){
 const r=refs(x,['stateId','assessmentRef']);
 if(!Array.isArray(x.candidates)||!x.candidates.length)throw new RangeError('candidates');
 const seen=new Set();
 const candidates=x.candidates.map(c=>{
 const lawId=id(c.lawId,'law');if(seen.has(lawId))throw new RangeError('duplicate law');seen.add(lawId);
 if(typeof c.eligible!=='boolean'||!Number.isFinite(c.hazard)||c.hazard<0)throw new RangeError('candidate');
 return {lawId,hazard:c.eligible?c.hazard:0};
 });
 const probabilities=politicalOutcomeProbabilities(candidates.map(c=>c.hazard),x.years);
 return {...r,candidates,probabilities,selectedOutcome:null,committed:false};
}
