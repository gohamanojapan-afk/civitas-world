import test from 'node:test';import assert from 'node:assert/strict';
import {selectCompetingProposal} from '../src/contract.mjs';
const a={lawId:'a',subjectId:'s',eligible:true,hazard:1,effects:['propose-a']};
const b={lawId:'b',subjectId:'s',eligible:true,hazard:1,effects:['propose-b']};
test('equal eligible hazards have equal event probabilities, order independent',()=>{
 const x={candidates:[a,b],years:1,uniform:.9};
 const r=selectCompetingProposal(x);assert.equal(r.candidates[0].probability,r.candidates[1].probability);assert.equal(r.selected.lawId,'b');
 assert.deepEqual(selectCompetingProposal({...x,candidates:[b,a]}),r);assert.equal(r.committed,false);
});
test('blocked candidates never selected and zero duration gives no event',()=>{
 const x={candidates:[{...a,eligible:false,hazard:100},b],years:1,uniform:.99};
 assert.equal(selectCompetingProposal(x).selected.lawId,'b');assert.equal(selectCompetingProposal(x).candidates[0].probability,0);
 assert.equal(selectCompetingProposal({...x,years:0}).selected,null);
 assert.equal(selectCompetingProposal({...x,uniform:0}).selected,null);
});
test('duplicate same subject and law rejected; distinct subjects permitted',()=>{
 assert.throws(()=>selectCompetingProposal({candidates:[a,a],years:1,uniform:.5}));
 assert.equal(selectCompetingProposal({candidates:[a,{...a,subjectId:'other'}],years:1,uniform:.5}).candidates.length,2);
});

test('canonical selector rejects incompatible execution effects before any draw',()=>{
 const x={candidates:[{...a,expectedEffect:'propose-a'},{...b,expectedEffect:'propose-b'}],years:1,uniform:.9};
 assert.equal(selectCompetingProposal(x).selected.lawId,'b');
 assert.throws(()=>selectCompetingProposal({...x,candidates:[{...a,expectedEffect:'propose-b'}]}),/effect mismatch/);
 assert.equal(selectCompetingProposal({...x,candidates:[{...a,eligible:false,effects:[],expectedEffect:'propose-a'}]}).selected,null);
});

import {evaluateDiplomacy} from '../src/diplomacy.mjs';
import {evaluateIntegrationDynasty} from '../src/integration-dynasty.mjs';
import {evaluateIndependenceMovement} from '../src/independence-laws.mjs';
test('international execution preserves consent and canonical law identity',()=>{
 const conditions=[{id:'external',met:true}],hazardPerYear=.2;
 const treaty=evaluateDiplomacy('TREATY',{conditions,factors:{benefit:1,cost:0,risk:0},hazardPerYear});
 const integration=evaluateIntegrationDynasty('INTEGRATION',{conditions,factors:{integrationUtility:1},required:{qualification:true,memberApproval:false,domesticRatification:true},routes:['economic'],hazardPerYear});
 const c=[{...treaty,subjectId:'pair',expectedEffect:'propose-treaty'},{...integration,subjectId:'pair',expectedEffect:'propose-integration'}];
 const r=selectCompetingProposal({candidates:c,years:1,uniform:.99});
 assert.equal(r.selected.lawId,treaty.lawId);assert.equal(r.candidates.find(v=>v.lawId===integration.lawId).probability,0);
 const m=evaluateIndependenceMovement({conditions,parentStateId:'p',regionId:'r',movementAssessmentRef:'a',coefficientRef:'c',baseHazardPerYear:.4,drivers:Array(6).fill(0),weights:Array(6).fill(1)});
 const other=evaluateIntegrationDynasty('INDEPENDENCE-MOVEMENT',{conditions,factors:{grievance:0,identity:0,organization:0,opportunity:0,satisfaction:0,mediation:0},hazardPerYear});
 assert.throws(()=>selectCompetingProposal({candidates:[m,other].map(l=>({...l,subjectId:'region',expectedEffect:'propose-independence-movement'})),years:1,uniform:.99}),/duplicate/);
});

test('interval proposals compete with annual hazards without double scaling',()=>{
 const {hazard,...candidate}=a;
 const interval={...candidate,years:2,probability:-Math.expm1(-2*hazard)};
 const x={candidates:[interval,b],years:2,uniform:.9};
 const r=selectCompetingProposal(x),expected=selectCompetingProposal({...x,candidates:[a,b]});
 assert.ok(Math.abs(r.noneProbability-expected.noneProbability)<1e-15);
 assert.ok(Math.abs(r.candidates[0].probability-expected.candidates[0].probability)<1e-15);
 assert.equal(r.selected.lawId,expected.selected.lawId);
 assert.throws(()=>selectCompetingProposal({...x,years:1}),/interval probability/);
 assert.throws(()=>selectCompetingProposal({...x,candidates:[{...interval,probability:1}]}),/saturated/);
 assert.equal(selectCompetingProposal({candidates:[{...interval,years:0,probability:0}],years:0,uniform:.99}).selected,null);
});
