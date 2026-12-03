import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ageOneYear,ageBandTotals,mortalityHazards,migrationPush,politicalMovementUtility,allocatePopulation,integerMortality} from '../src/models/sm03.mjs'
test('annual aging preserves survivors and births',()=>{const a=Array(76).fill(1);const b=ageOneYear(a,3);assert.equal(b[0],3);assert.equal(b[75],2);assert.equal(b.reduce((s,v)=>s+v,0),79);assert.deepEqual(ageBandTotals(a),[15,15,15,15,15,1])})
test('mortality components',()=>assert.deepEqual(mortalityHazards(.1,2,[.3,.4]),[.2,.3,.4]))
test('migration push',()=>assert.equal(migrationPush(Array(8).fill(50),Array(8).fill(1)),50))
test('political movement utility',()=>assert.equal(politicalMovementUtility([10,20,30,40,50],[1,1,1,1,1]),50))
test('integer allocation preserves population and expected shares',()=>{let sums=[0,0,0];for(let i=0;i<100;i++){let a=allocatePopulation(7,[.2,.3,.5],(i+.5)/100);assert.equal(a.reduce((s,v)=>s+v,0),7);a.forEach((v,j)=>sums[j]+=v)}assert.deepEqual(sums,[140,210,350]);assert.throws(()=>allocatePopulation(5,[.2,.3],.5),RangeError)})
test('integer mortality no double counting',()=>{for(let i=0;i<100;i++){const r=integerMortality(17,[.1,.2,3],1,i/100);assert.equal(r.survivors+r.deaths.reduce((s,v)=>s+v,0),17)}assert.deepEqual(integerMortality(10,[0,0],1,.5),{survivors:10,deaths:[0,0]})})
