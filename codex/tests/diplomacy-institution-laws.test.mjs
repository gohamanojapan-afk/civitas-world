import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/diplomacy-institution-laws.mjs';
const base={conditions:[{id:'external',met:true}],hazardPerYear:.1};
const fixtures=[
 ['evaluateInternationalInstitution',{members:['a','b'],sharedIssueRef:'s',cooperationAssessmentRef:'c',foundingDecisionRef:'f'},'automaticMembership'],
 ['evaluateInternationalNorm',{normProposalRef:'n',agreementRef:'a',existenceAssessmentRef:'e',bindingAssessmentRef:'b',complianceAssessmentRef:'c'},'automaticCompliance'],
 ['evaluateInternationalOrderChange',{domain:'academic',priorCenters:['a'],proposedCenters:['b','c'],influenceAssessmentRef:'i',historicalOrderRef:'h'},'fixedPoleCount'],
 ['evaluateDiplomaticCrisis',{firstPartyId:'a',secondPartyId:'b',incidentRef:'i',responsibilityAssessmentRef:'r',crisisAssessmentRef:'c'},'automaticEscalation'],
 ['evaluateCrisisSpillover',{crisisId:'c',thirdPartyId:'d',originalParties:['a','b'],allianceRef:'a',dependencyRef:'d',authorityRef:'u',historyRef:'h',exposureAssessmentRef:'e'},'automaticParticipation'],
 ['evaluateColdWarTermination',{coldWarId:'c',regimeAssessmentRef:'r',economicAssessmentRef:'e',reconciliationAssessmentRef:'q',terminationDecisionRef:'t'},'automaticTermination'],
 ['evaluateNewRivalry',{previousConflictId:'p',previousTerminationRef:'t',newRelationshipRef:'n',newRivalryAssessmentRef:'a'},'fixedSuccessorConflict']
];
for(const [name,x,flag] of fixtures)test(name+' conditional proposal only',()=>{
 const r=m[name]({...base,...x});assert.equal(r[flag],false);assert.equal(r.hazard,.1);assert.equal(r.committed,false);
 const denied=m[name]({...base,...x,conditions:[{id:'external',met:false}]});assert.deepEqual(denied.effects,[]);assert.equal(denied.hazard,0);
 assert.throws(()=>m[name]({...base,...x,conditions:[]}));
});
test('international institution requires distinct multiple participants',()=>{
 const x={...base,...fixtures[0][1]};assert.equal(m.evaluateInternationalInstitution({...x,members:['a']}).eligible,false);assert.throws(()=>m.evaluateInternationalInstitution({...x,members:['a','a']}));
});
test('international order does not prescribe the number of centers',()=>{
 const x={...base,...fixtures[2][1]};for(const proposedCenters of [[],['a'],['a','b','c','d']])assert.deepEqual(m.evaluateInternationalOrderChange({...x,proposedCenters}).proposedCenters,proposedCenters);
});
test('crisis spillover must concern a distinct third party',()=>{const x={...base,...fixtures[4][1]};assert.throws(()=>m.evaluateCrisisSpillover({...x,thirdPartyId:'a'}));});

test('cold war requires long-term rivalry without direct war',()=>{
 const x={...base,firstPartyId:'a',secondPartyId:'b',rivalryAssessmentRef:'r',durationAssessmentRef:'d',directConflictAssessmentRef:'c',longTermRivalry:true,directWar:false};
 assert.equal(m.evaluateColdWarEligibility(x).hazard,.1);
 for(const y of [{...x,directWar:true},{...x,longTermRivalry:false}]){
  const r=m.evaluateColdWarEligibility(y);assert.equal(r.hazard,0);assert.deepEqual(r.effects,[]);
 }
 assert.throws(()=>m.evaluateColdWarEligibility({...x,directWar:null}));
 assert.throws(()=>m.evaluateColdWarEligibility({...x,secondPartyId:'a'}));
});
