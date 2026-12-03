import {test} from 'node:test'
import assert from 'node:assert/strict'
import {authorityLayers,originalCivilizationShares,titleValue,authoritySanctionEffect,exclusiveDelegationBudget,historicalImpactProfile} from '../src/models/sm10.mjs'
test('authority layers independent',()=>assert.deepEqual(authorityLayers(Array(6).fill(1),Array(6).fill(0),Array(6).fill(.5)),{capacity:Array(6).fill(1),recognition:Array(6).fill(0),influence:Array(6).fill(.5)}))
test('six civilization shares conserve nonzero columns',()=>{const a=Array.from({length:6},(_,i)=>[i+1,0,0,0,0,0]);const s=originalCivilizationShares(a);assert.ok(Math.abs(s.reduce((n,v)=>n+v[0],0)-1)<1e-12);assert.ok(s.every(v=>v[1]===0))})
test('title value requires all factors',()=>{assert.equal(titleValue(1,.5,1,.5),.25);assert.equal(titleValue(1,1,0,1),0)})
test('sanctions ineffective without dependency',()=>assert.equal(authoritySanctionEffect(1,0,1,1),0))
test('exclusive delegation conserves units',()=>{assert.deepEqual(exclusiveDelegationBudget(100n,[30n,20n]),{used:50n,remaining:50n});assert.throws(()=>exclusiveDelegationBudget(10n,[11n]),RangeError)})
test('historical impacts independent and signed',()=>assert.deepEqual(historicalImpactProfile([1,-1,0,2,3,4,5,6]),[1,-1,0,2,3,4,5,6]))
