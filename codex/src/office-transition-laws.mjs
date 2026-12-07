// SM10 32–38: office, title and effective power are independent.
// Delegation uses the existing ME integer budget; no actual authority transfer.
import {describeStochasticLaw,evaluateConditions} from './contract.mjs';
import {exclusiveDelegationBudget,effectivePower} from '../../engine/src/models/sm10.mjs';
const id=(v,k)=>{if(typeof v!=='string'||!v.trim())throw new TypeError(k);return v};
const refs=(x,keys)=>Object.fromEntries(keys.map(k=>[k,id(x[k],k)]));
const flag=(v,k)=>{if(typeof v!=='boolean')throw new TypeError(k);return v};
function propose(name,x,r,effect,gates=[]){
 evaluateConditions(x.conditions);
 return {lawId:'WL-SM10-'+name,...describeStochasticLaw({conditions:[...x.conditions,...gates],hazardPerYear:x.hazardPerYear,effects:[effect]}),...r,committed:false};
}
export function evaluateOfficeAppointment(x){
 const r=refs(x,['appointingActorId','candidateId','officeId','institutionRef','recognitionRef']);
 if(!['hereditary','appointment','election','parliament','party','religious-recognition'].includes(x.method))throw new TypeError('method');
 return propose('OFFICE-APPOINTMENT',x,{...r,method:x.method,automaticEffectivePower:false},'propose-office-appointment',[{id:'institutional-approval',met:flag(x.approved,'approved')}]);
}
export function evaluateExclusiveDelegation(x){
 const r=refs(x,['grantorId','recipientId','rightId','scopeRef','termRef','revocationRef','ledgerRef']);
 if(r.grantorId===r.recipientId)throw new RangeError('distinct actors');
 if(!Array.isArray(x.existingAllocations)||typeof x.requested!=='bigint'||x.requested<=0n)throw new RangeError('positive delegation units');
 const budget=exclusiveDelegationBudget(x.total,x.existingAllocations);
 const permitted=x.requested<=budget.remaining;
 const redelegationAllowed=flag(x.redelegationAllowed,'redelegationAllowed');
 return propose('EXCLUSIVE-DELEGATION',x,{...r,budget,requested:x.requested,remainingAfter:permitted?budget.remaining-x.requested:null,redelegationAllowed,automaticTransfer:false},'propose-exclusive-delegation',[{id:'within-budget',met:permitted},{id:'delegation-approved',met:flag(x.approved,'approved')}]);
}
export function evaluateOfficePower(x){
 const r=refs(x,['personId','officeId','powerAssessmentRef','coefficientRef']);
 const power=effectivePower(x.resources,x.mobilization,x.weights);
 return propose('OFFICE-POWER-REVIEW',x,{...r,power,officeExists:flag(x.officeExists,'officeExists'),automaticTitleLoss:false},'propose-office-power-review');
}
export function evaluateOfficeSuccession(x){
 const r=refs(x,['deceasedHolderId','candidateId','officeId','successionInstitutionRef','decisionRef']);
 if(r.deceasedHolderId===r.candidateId)throw new RangeError('distinct persons');
 return propose('OFFICE-SUCCESSION',x,{...r,automaticOtherOfficeTransfer:false,automaticEffectivePower:false},'propose-office-succession',[{id:'holder-deceased',met:flag(x.holderDeceased,'holderDeceased')},{id:'succession-approved',met:flag(x.approved,'approved')}]);
}
