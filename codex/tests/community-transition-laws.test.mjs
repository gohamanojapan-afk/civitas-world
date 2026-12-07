import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/community-transition-laws.mjs';
const base={conditions:[{id:'external',met:true}],hazardPerYear:.2};
const entry={...base,memberId:'a',communityId:'b',routeRef:'r',institutionalAssessmentRef:'i',coefficientRef:'c',membershipEdges:[],candidateClaims:[],benefits:[3],benefitWeights:[1],costs:[1],costWeights:[1],baseHazardPerYear:.2,years:1};
test('entry uses ME utility and conditional probability, no automatic membership',()=>{
 const r=m.evaluateCommunityEntry(entry);assert.equal(r.utility,2);assert.ok(r.probability>0&&r.probability<1);assert.equal(r.committed,false);assert.equal(r.automaticMembership,false);
 const denied=m.evaluateCommunityEntry({...entry,conditions:[{id:'external',met:false}]});assert.equal(denied.probability,0);assert.deepEqual(denied.effects,[]);
});
test('entry rejects cycle, duplicate membership and exclusive rights conflict',()=>{
 for(const x of [{membershipEdges:[{memberId:'b',communityId:'a'}]},{membershipEdges:[{memberId:'a',communityId:'b'}]},{candidateClaims:[{owner:'a',right:'trade',recipient:'b',exclusive:true},{owner:'a',right:'trade',recipient:'c',exclusive:false}]}]){
 const r=m.evaluateCommunityEntry({...entry,...x});assert.equal(r.eligible,false);assert.equal(r.probability,0);
 }
});
test('multiple nonconflicting memberships permitted',()=>assert.equal(m.evaluateCommunityEntry({...entry,membershipEdges:[{memberId:'a',communityId:'c'}]}).eligible,true));
test('exit requires existing membership and explicit procedures',()=>{
 const x={...base,memberId:'a',communityId:'b',treatyRef:'t',domesticProcedureRef:'d',negotiationRef:'n',membershipEdges:[{memberId:'a',communityId:'b'}],treatyAllows:true,domesticProcedureMet:true,negotiationMet:true};
 assert.equal(m.evaluateCommunityExit(x).hazard,.2);
 for(const y of [{membershipEdges:[]},{treatyAllows:false},{domesticProcedureMet:false},{negotiationMet:false}])assert.equal(m.evaluateCommunityExit({...x,...y}).hazard,0);
});
test('integration stage changes do not force sequence or other dimensions',()=>{
 const x={...base,communityId:'c',currentStageRef:'high',proposedStageRef:'low',transitionAssessmentRef:'a'};
 for(const r of [m.evaluateIntegrationTransition(x),m.evaluateIntegrationTransition({...x,currentStageRef:'low',proposedStageRef:'high'})]){
 assert.equal(r.fixedSequence,false);assert.equal(r.automaticTerritorialMerger,false);assert.equal(r.automaticEthnicFusion,false);assert.equal(r.automaticEconomicIntegration,false);
 }
});
