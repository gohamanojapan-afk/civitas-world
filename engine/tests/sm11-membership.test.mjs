import {test} from 'node:test'
import assert from 'node:assert/strict'
import {exclusiveClaimConflicts,uniqueMemberLeaves,aggregateMemberStock,effectiveInfluenceShares,formerStateIdentityAfter} from '../src/models/sm11.mjs'
test('exclusive conflict only for same owner and right',()=>{const a={owner:'A',right:'currency',recipient:'U',exclusive:true};assert.equal(exclusiveClaimConflicts([a,{...a,recipient:'V'}]).length,1);assert.equal(exclusiveClaimConflicts([a,{...a,right:'defense',recipient:'V'}]).length,0)})
test('nested membership deduplicates shared leaves',()=>assert.deepEqual(uniqueMemberLeaves('U',{U:['X','Y'],X:['A','B'],Y:['B','C']}),['A','B','C']))
test('membership cycle rejected',()=>assert.throws(()=>uniqueMemberLeaves('U',{U:['V'],V:['U']}),/cycle/))
test('stock counted once and missing stock rejected',()=>{assert.equal(aggregateMemberStock('U',{U:['A','X'],X:['A','B']},{A:10n,B:20n}),30n);assert.throws(()=>aggregateMemberStock('U',{U:['A']},{}))})
test('influence can reverse without founder privilege',()=>{const w=[1,0,0,0,0,0],p=v=>[v,0,0,0,0,0];assert.deepEqual(effectiveInfluenceShares([p(1),p(0)],w),[1,0]);assert.deepEqual(effectiveInfluenceShares([p(0),p(1)],w),[0,1]);assert.equal(effectiveInfluenceShares([p(0)],w),null)})
test('former identity decays by half-life',()=>assert.equal(formerStateIdentityAfter(.8,100,100),.4))
