import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/diplomacy-strategy-laws.mjs';
const base={conditions:[{id:'assessment',met:true}],hazardPerYear:.2};
const fixtures=[
 ['evaluateDiplomaticStrategy',{partyId:'p',relationshipRef:'r',strategyAssessmentRef:'s',decisionRef:'d',strategy:'neutrality'},'fixedStrategy'],
 ['evaluateNeutrality',{partyId:'p',declarationRef:'d',externalRecognitionRef:'r',policyAssessmentRef:'a',policy:'permanent'},'automaticRecognition'],
 ['evaluateTensionReduction',{relationshipRef:'r',limitationProposalRef:'l',disclosureAssessmentRef:'d',negotiationRef:'n'},'automaticAgreement'],
 ['evaluateMultilateralTreaty',{participants:['a','b'],treatyProposalRef:'p',termsAssessmentRef:'t',consentAssessmentRef:'c'},'automaticAccession'],
 ['evaluateDomesticDiplomaticUse',{partyId:'p',diplomaticIssueRef:'i',domesticAssessmentRef:'d',longTermCostRef:'c'},'automaticSupport'],
 ['evaluateCivilianDiplomacy',{civilianRelationshipRef:'c',governmentRelationshipRef:'g',exchangeAssessmentRef:'e',channel:'academic'},'automaticGovernmentChange'],
 ['evaluateNonStateIncident',{incidentId:'i',legalSovereignId:'s',effectiveControllerId:'c',responsibleActorId:'a',responsibilityAssessmentRef:'r'},'automaticSovereignLiability']
];
for(const [name,x,flag] of fixtures)test(name+' preserves external decisions',()=>{
 const r=m[name]({...base,...x});assert.equal(r[flag],false);assert.equal(r.hazard,.2);assert.equal(r.committed,false);
 const denied=m[name]({...base,...x,conditions:[{id:'assessment',met:false}]});assert.equal(denied.hazard,0);assert.deepEqual(denied.effects,[]);
 assert.throws(()=>m[name]({...base,...x,conditions:[]}));
});
test('all six strategies remain selectable without fixed progression',()=>{for(const strategy of m.diplomaticStrategies)assert.equal(m.evaluateDiplomaticStrategy({...base,...fixtures[0][1],strategy}).strategy,strategy)});
test('multilateral treaty permits two or more distinct participants',()=>{const x={...base,...fixtures[3][1]};assert.equal(m.evaluateMultilateralTreaty({...x,participants:['a']}).eligible,false);assert.equal(m.evaluateMultilateralTreaty({...x,participants:['a','b','c','d']}).eligible,true);assert.throws(()=>m.evaluateMultilateralTreaty({...x,participants:['a','a']}))});
test('legal sovereignty, effective control and responsibility remain separate',()=>{const r=m.evaluateNonStateIncident({...base,...fixtures[6][1]});assert.deepEqual([r.legalSovereignId,r.effectiveControllerId,r.responsibleActorId],['s','c','a'])});
