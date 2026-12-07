import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/diplomacy-obligation-laws.mjs';
const base={conditions:[{id:'external',met:true}],hazardPerYear:.2};
test('unresolved classification blocks treaty consequence proposal',()=>{
 const x={...base,treatyId:'t',complianceAssessmentRef:'c',trustRef:'t1',memoryRef:'m',reputationRef:'r'};
 const r=m.evaluateTreatyBreachConsequences({...x,classification:'unresolved'});assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);
 for(const classification of ['intentional','force-majeure']){const q=m.evaluateTreatyBreachConsequences({...x,classification});assert.equal(q.classification,classification);assert.equal(q.automaticPenalty,false);assert.equal(q.committed,false);}
 assert.throws(()=>m.evaluateTreatyBreachConsequences({...x,classification:'unknown'}));
});
test('succession requires review, not automatic cancellation',()=>{
 const x={...base,treatyId:'t',transitionRef:'x',successorRef:'s',obligationAssessmentRef:'o'};
 const r=m.evaluateTreatySuccession(x);assert.equal(r.automaticCancellation,false);assert.equal(r.automaticSuccession,false);
 assert.deepEqual(m.evaluateTreatySuccession({...x,conditions:[{id:'external',met:false}]}).effects,[]);
});
test('conflicting treaties permit renegotiation and arbitration',()=>{
 const x={...base,firstTreatyId:'a',secondTreatyId:'b',conflictAssessmentRef:'c'};
 const r=m.evaluateTreatyConflict(x);assert.equal(r.renegotiationAllowed,true);assert.equal(r.arbitrationAllowed,true);assert.equal(r.automaticCancellation,false);
 assert.throws(()=>m.evaluateTreatyConflict({...x,secondTreatyId:'a'}));
});
test('support recipient and alliance participant retain independent decisions',()=>{
 const a=m.describeSupportAutonomy({supporterId:'s',recipientId:'r',requestRef:'q',recipientDecisionRef:'d'});
 const b=m.describeAllianceDecision({treatyId:'t',partyId:'p',obligationRef:'o',independentDecisionRef:'d'});
 assert.equal(a.refusalAllowed,true);assert.equal(a.automaticCompliance,false);assert.equal(b.automaticParticipation,false);
 for(const r of [a,b]){assert.equal(r.committed,false);assert.deepEqual(r.effects,[]);}
});

test('breach review requires nonempty external conditions',()=>assert.throws(()=>m.evaluateTreatyBreachConsequences({conditions:[],classification:'intentional',hazardPerYear:.2,treatyId:'t',complianceAssessmentRef:'c',trustRef:'t1',memoryRef:'m',reputationRef:'r'})));

test('foreign support proposal requires independent purpose records and recipient consent',()=>{
 const x={...base,supporterId:'a',recipientId:'b',supporterPurposeRef:'p1',recipientPurposeRef:'p2',supportAssessmentRef:'s',recipientDecisionRef:'d',requestRef:'q',capabilityAssessmentRef:'c',dependencyAssessmentRef:'dep',autonomyAssessmentRef:'aut',recipientConsents:true};
 const r=m.evaluateForeignSupportReview(x);assert.equal(r.hazard,.2);assert.equal(r.automaticTransfer,false);assert.equal(r.autonomy.refusalAllowed,true);assert.equal(r.committed,false);
 const denied=m.evaluateForeignSupportReview({...x,recipientConsents:false});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
 assert.throws(()=>m.evaluateForeignSupportReview({...x,recipientPurposeRef:'p1'}));assert.throws(()=>m.evaluateForeignSupportReview({...x,recipientConsents:undefined}));
});
