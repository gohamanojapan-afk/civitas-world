import test from 'node:test';import assert from 'node:assert/strict';import * as p from '../src/person-dynasty.mjs';
test('individualization conserves population',()=>assert.equal(p.proposePersonEmergence({population:100,groupId:'farmers',personType:'scholar',hazardPerYear:1}).populationDelta,0));
test('empty population cannot generate person',()=>{const x={population:0,groupId:'g',personType:'t',hazardPerYear:0};assert.equal(p.proposePersonEmergence(x).eligible,false);assert.throws(()=>p.proposePersonEmergence({...x,hazardPerYear:1}))});
test('branch preserves parent history',()=>{const x={parentDynastyId:'a',childDynastyId:'b',accepted:true};assert.equal(p.proposeDynastyBranch(x).preserveParentHistory,true);assert.throws(()=>p.proposeDynastyBranch({...x,childDynastyId:'a'}))});
test('political extinction not bloodline extinction',()=>assert.equal(p.assessDynastyExtinction({dynastyId:'a',politicallyExtinct:true,bloodlineExtinct:false}).bloodlineExtinct,false));
test('regency reasons and distinct people',()=>{for(const reason of ['minority','illness','absence'])assert.equal(p.proposeRegency({rulerId:'a',regentId:'b',reason,accepted:true}).effects.length,1);assert.throws(()=>p.proposeRegency({rulerId:'a',regentId:'a',reason:'illness',accepted:true}))});
test('regency outcome may retain power',()=>{for(const outcome of ['return-power','retain-effective-power'])assert.equal(p.proposeRegencyOutcome({regencyId:'r',outcome,accepted:true}).effects.length,1)});

test('person emergence uses remaining eligible population and never adds population',()=>{
 const x={population:100,individualized:20,groupId:'g',personType:'t',populationRef:'p',coefficientRef:'c',baseRate:.01,environment:2,conditions:[{id:'external',met:true}]};
 const r=p.evaluatePersonEmergence(x);assert.equal(r.available,80);assert.equal(r.hazard,1.6);assert.equal(r.populationDelta,0);assert.equal(r.committed,false);
 const empty=p.evaluatePersonEmergence({...x,individualized:100});assert.equal(empty.hazard,0);assert.deepEqual(empty.effects,[]);
 assert.equal(p.evaluatePersonEmergence({...x,conditions:[{id:'external',met:false}]}).hazard,0);
 assert.throws(()=>p.evaluatePersonEmergence({...x,individualized:101}));
});
