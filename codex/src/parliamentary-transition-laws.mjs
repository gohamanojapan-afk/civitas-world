// SM08 80–86,89: representative institutions and government formation.
// Seats and legal procedure are separate from authority and implementation.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {coalitionMajority} from '../../engine/src/models/sm08.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM08-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateRepresentativeInstitution(x){
 const r=refs(x,['stateId','institutionId','institutionRef','representationRef']);
 if(!Array.isArray(x.chambers)||!x.chambers.length)throw new RangeError('chambers');
 const seen=new Set();
 const chambers=x.chambers.map(c=>{
 const chamberId=id(c.chamberId,'chamber');
 if(seen.has(chamberId))throw new RangeError('duplicate chamber');seen.add(chamberId);
 if(!['population','region','estate','mixed'].includes(c.basis))throw new TypeError('basis');
 if(!Array.isArray(c.representatives)||!c.representatives.length)throw new RangeError('representatives');
 const ids=c.representatives.map(a=>id(a.representativeId,'representative'));
 if(new Set(ids).size!==ids.length)throw new RangeError('duplicate representative');
 const seats=coalitionMajority(c.representatives.map(a=>a.seats),[]);
 return {chamberId,basis:c.basis,totalSeats:seats.total,representatives:c.representatives.map((a,i)=>({representativeId:ids[i],seats:a.seats}))};
 });
 return propose('REPRESENTATIVE-INSTITUTION',x,{...r,chambers,automaticPoliticalEquality:false},'propose-representative-institution');
}
export function evaluateParliamentaryAgreement(x){
 const r=refs(x,['institutionId','motionId','policyAssessmentRef','negotiationRef']);
 if(!Array.isArray(x.chambers)||!x.chambers.length)throw new RangeError('chambers');
 const seen=new Set();
 const chambers=x.chambers.map(c=>{
 const chamberId=id(c.chamberId,'chamber');if(seen.has(chamberId))throw new RangeError('duplicate chamber');seen.add(chamberId);
 const seats=coalitionMajority(c.seats,c.supporters);
 if(!Number.isFinite(c.threshold)||c.threshold<0||c.threshold>1)throw new RangeError('explicit threshold');
 const inclusive=flag(c.inclusive,'inclusive');
 const share=seats.total===0?null:seats.held/seats.total;
 return {chamberId,...seats,share,passed:share!==null&&(inclusive?share>=c.threshold:share>c.threshold)};
 });
 return propose('PARLIAMENTARY-AGREEMENT',x,{...r,chambers,automaticImplementation:false},'propose-parliamentary-agreement',[{id:'chambers-approved',met:chambers.every(c=>c.passed)}]);
}
export function evaluateGovernmentFormation(x){
 const r=refs(x,['stateId','governmentId','institutionRef','headOfStateDecisionRef','supportAgreementRef']);
 const seats=coalitionMajority(x.seats,x.supporters);
 const minorityPermitted=flag(x.minorityPermitted,'minorityPermitted');
 return propose('GOVERNMENT-FORMATION',x,{...r,...seats,minorityPermitted,automaticStableGovernment:false},'propose-government-formation',[{id:'parliamentary-route',met:seats.total>0&&(seats.majority||minorityPermitted)},{id:'institution-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateElectionAcceptance(x){
 const r=refs(x,['electionId','actorId','procedureRef','trustAssessmentRef','interestAssessmentRef','decisionRef']);
 return propose('ELECTION-ACCEPTANCE',x,{...r,accepted:flag(x.accepted,'accepted'),automaticInvalidation:false,automaticConflict:false},'propose-election-response');
}
