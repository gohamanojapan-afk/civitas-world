import {test} from 'node:test'
import assert from 'node:assert/strict'
import {expectedBirths,expectedDeathsByCause,populationCapacities,destinationProbabilities,constrainedMigration} from '../src/models/sm03.mjs'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9)
test('age-specific births',()=>{close(expectedBirths([100,200],[0.1,0.2],0.5),25);assert.throws(()=>expectedBirths([1],[],1),RangeError)})
test('competing deaths conserve expected population',()=>{const r=expectedDeathsByCause(1000,[0.1,0.2],1);close(r.survivors+r.deaths.reduce((a,b)=>a+b,0),1000);close(r.deaths[1],2*r.deaths[0]);assert.deepEqual(expectedDeathsByCause(10,[0,0],1),{survivors:10,deaths:[0,0]})})
test('separate capacities',()=>{const r=populationCapacities(100,80,[100,100,100,100],[1,1,1,1]);assert.equal(r.survival,80);close(r.social,100)})
test('stable migration softmax',()=>{assert.deepEqual(destinationProbabilities([1000,1000],1),[0.5,0.5]);const p=destinationProbabilities([1000,999,998],1);close(p.reduce((a,b)=>a+b,0),1);assert.ok(p[0]>p[1]);assert.throws(()=>destinationProbabilities([1],0),RangeError)})
test('migration constraints',()=>{assert.equal(constrainedMigration(100,80,50,60),50);assert.equal(constrainedMigration(100,0,50,60),0)})
