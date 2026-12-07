import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/diplomacy-economic-laws.mjs';
const base={conditions:[{id:'assessment',met:true}],hazardPerYear:.3};
const cases=[
 ['evaluateEconomicRestrictionReview',{issuerId:'a',affectedPartyId:'b',policyRef:'p',issuerImpactRef:'i',recipientImpactRef:'r',thirdPartyImpactRefs:['c']},'automaticImplementation'],
 ['evaluateEconomicAdaptation',{partyId:'a',restrictionRef:'r',alternativeSupplyRef:'s',domesticProductionRef:'p',alternativeFinanceRef:'f'},'automaticResourceCreation'],
 ['evaluateEconomicAid',{donorId:'a',recipientId:'b',aidAssessmentRef:'a1',resourceLedgerRef:'r',financeLedgerRef:'f',recipientDecisionRef:'d',kind:'food'},'automaticTransfer'],
 ['evaluateLoanDiplomacy',{creditorId:'a',debtorId:'b',debtLedgerRef:'l',influenceAssessmentRef:'i',debtorDecisionRef:'d'},'automaticPoliticalCompliance'],
 ['evaluateDependencyExit',{partyId:'a',dependencyAssessmentRef:'d',alternativeAssessmentRef:'a1',decisionRef:'r'},'automaticExit']
];
for(const [name,evidence,flag] of cases)test(name+' proposal only',()=>{
 const x={...base,...evidence};const before=JSON.stringify(x);const r=m[name](x);
 assert.equal(r.hazard,.3);assert.equal(r[flag],false);assert.equal(r.committed,false);assert.equal(JSON.stringify(x),before);
 const denied=m[name]({...x,conditions:[{id:'assessment',met:false}]});
 assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
 assert.throws(()=>m[name]({...x,conditions:[]}));
});
test('aid cannot omit finance evidence or use same party',()=>{const x={...base,...cases[2][1]};assert.throws(()=>m.evaluateEconomicAid({...x,financeLedgerRef:''}));assert.throws(()=>m.evaluateEconomicAid({...x,recipientId:'a'}));});
const negotiation={...base,parties:['a','b'],reservations:[2,3],options:[{id:'x',utilities:[2,3]},{id:'y',utilities:[5,2]},{id:'z',utilities:[1,9]}],negotiationId:'n',utilityAssessmentRef:'u'};
test('existing numerical model filters mutually acceptable options without selecting',()=>{
 const r=m.evaluateDiplomaticNegotiation(negotiation);assert.deepEqual(r.acceptableOptionIds,['x']);assert.equal(r.selectedOptionId,null);assert.equal(r.automaticAgreement,false);assert.equal(r.hazard,.3);
 const denied=m.evaluateDiplomaticNegotiation({...negotiation,reservations:[6,10]});assert.equal(denied.eligible,false);assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
});
test('negotiation rejects ambiguous parties, options or units alignment',()=>{
 assert.throws(()=>m.evaluateDiplomaticNegotiation({...negotiation,parties:['a','a']}));
 assert.throws(()=>m.evaluateDiplomaticNegotiation({...negotiation,options:[negotiation.options[0],negotiation.options[0]]}));
 assert.throws(()=>m.evaluateDiplomaticNegotiation({...negotiation,reservations:[2]}));
 assert.throws(()=>m.evaluateDiplomaticNegotiation({...negotiation,conditions:[]}));
});

test('treaty utility uses benefit, concession cost and risk for each identified party',()=>{
 const x={...negotiation,treatyProposalRef:'t',options:[
 {id:'x',assessments:[{partyId:'a',benefit:6,cost:2,risk:1},{partyId:'b',benefit:5,cost:1,risk:1}]},
 {id:'y',assessments:[{partyId:'a',benefit:9,cost:1,risk:0},{partyId:'b',benefit:4,cost:1,risk:1}]}]};
 const before=JSON.stringify(x);const r=m.evaluateTreatyNegotiation(x);
 assert.deepEqual(r.optionUtilities,[{id:'x',utilities:[3,3]},{id:'y',utilities:[8,2]}]);
 assert.deepEqual(r.acceptableOptionIds,['x']);assert.equal(r.automaticRatification,false);assert.equal(r.selectedOptionId,null);assert.equal(JSON.stringify(x),before);
 const blocked=m.evaluateTreatyNegotiation({...x,reservations:[4,4]});assert.equal(blocked.hazard,0);assert.deepEqual(blocked.effects,[]);
 const swapped={...x,options:[{...x.options[0],assessments:[...x.options[0].assessments].reverse()}]};assert.throws(()=>m.evaluateTreatyNegotiation(swapped));
 assert.throws(()=>m.evaluateTreatyNegotiation({...x,options:[{id:'z',assessments:[{partyId:'a',benefit:1,cost:-1,risk:0},{partyId:'b',benefit:1,cost:0,risk:0}]}]}));
});
