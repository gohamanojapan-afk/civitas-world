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
