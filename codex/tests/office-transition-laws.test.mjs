import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/office-transition-laws.mjs';
const b={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('appointment routes do not grant effective power automatically',()=>{
 const x={...b,appointingActorId:'a',candidateId:'b',officeId:'o',institutionRef:'i',recognitionRef:'r',approved:true};
 for(const method of ['hereditary','appointment','election','parliament','party','religious-recognition'])assert.equal(m.evaluateOfficeAppointment({...x,method}).automaticEffectivePower,false);
 assert.equal(m.evaluateOfficeAppointment({...x,method:'election',approved:false}).hazard,0);
});
test('exclusive delegation respects exact remaining authority',()=>{
 const x={...b,grantorId:'a',recipientId:'b',rightId:'r',scopeRef:'s',termRef:'t',revocationRef:'v',ledgerRef:'l',total:10n,existingAllocations:[3n,4n],requested:3n,approved:true,redelegationAllowed:false};
 const r=m.evaluateExclusiveDelegation(x);assert.equal(r.budget.remaining,3n);assert.equal(r.remainingAfter,0n);assert.equal(r.committed,false);
 const denied=m.evaluateExclusiveDelegation({...x,requested:4n});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
 assert.throws(()=>m.evaluateExclusiveDelegation({...x,existingAllocations:[11n]}));
});
test('an existing office may have no effective power',()=>{
 const x={...b,personId:'p',officeId:'o',powerAssessmentRef:'a',coefficientRef:'c',resources:[10],mobilization:[0],weights:[1],officeExists:true};
 const r=m.evaluateOfficePower(x);assert.equal(r.power,0);assert.equal(r.officeExists,true);assert.equal(r.automaticTitleLoss,false);
});
test('succession is office-specific and gated on death and approval',()=>{
 const x={...b,deceasedHolderId:'a',candidateId:'b',officeId:'o',successionInstitutionRef:'i',decisionRef:'d',holderDeceased:true,approved:true};
 const r=m.evaluateOfficeSuccession(x);assert.equal(r.automaticOtherOfficeTransfer,false);assert.equal(r.automaticEffectivePower,false);
 for(const k of ['holderDeceased','approved'])assert.equal(m.evaluateOfficeSuccession({...x,[k]:false}).hazard,0);
});
