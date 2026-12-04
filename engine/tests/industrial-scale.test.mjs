import {test} from 'node:test'
import assert from 'node:assert/strict'
import {productionAlternatives,averageProductionCost,industrialScalePenalty,industrialClusterProfile} from '../src/models/industrial-scale.mjs'
test('alternative input survives shortage',()=>assert.deepEqual(productionAlternatives([{id:'a',potential:10,facility:10,inputs:{coal:2}},{id:'b',potential:10,facility:10,inputs:{wood:3}}],{wood:15}),[{id:'a',output:0},{id:'b',output:5}]))
test('alternative evaluations do not consume inventory',()=>{const i={wood:15};productionAlternatives([{id:'a',potential:10,facility:10,inputs:{wood:3}}],i);assert.deepEqual(i,{wood:15})})
test('fixed cost dilution',()=>{assert.equal(averageProductionCost(10,100,2),12);assert.equal(averageProductionCost(100,100,2),3);assert.equal(averageProductionCost(0,100,2),null)})
test('independent scale burdens',()=>assert.ok(industrialScalePenalty(1,1,1,[1,1,1])>industrialScalePenalty(0,0,0,[1,1,1])))
test('cluster axes retained',()=>{const p=industrialClusterProfile(1,0,1,0,[1,1,1,1]);assert.equal(p.score,.5);assert.equal(p.axes.skills,0)})
