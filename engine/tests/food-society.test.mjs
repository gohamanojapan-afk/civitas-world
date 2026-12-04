import {test} from 'node:test'
import assert from 'node:assert/strict'
import {foodPreferenceShares,dietSharesAfter,distributeFarmSurplus,foodGrievance} from '../src/models/food-society.mjs'
test('finite taboo penalty does not force exclusion',()=>{const p=foodPreferenceShares([0,-4]);assert.ok(p[1]>0&&p[1]<p[0]);assert.ok(Math.abs(p.reduce((a,b)=>a+b)-1)<1e-12)})
test('stable large utilities',()=>assert.deepEqual(foodPreferenceShares([1000,1000]),[.5,.5]))
test('diet change preserves shares',()=>{const p=dietSharesAfter([1,0],[0,1],.1,10);assert.ok(p[1]>0&&p[1]<1);assert.ok(Math.abs(p[0]+p[1]-1)<1e-12)})
test('zero time preserves diet',()=>assert.deepEqual(dietSharesAfter([1,0],[0,1],1,0),[1,0]))
test('exact surplus conservation and zero weight',()=>{const q=distributeFarmSurplus(101n,[50n,0n,20n,30n]);assert.equal(q.owners,0n);assert.equal(Object.values(q).reduce((a,b)=>a+b,0n),101n)})
test('trust mitigates grievance without choosing political outcome',()=>assert.ok(foodGrievance(.8,.8,.8,1,[1,1,1,1])<foodGrievance(.8,.8,.8,0,[1,1,1,1])))
