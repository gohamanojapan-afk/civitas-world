import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
const make=()=>new ConservationLedger({population:new Map([['a',100]]),food:new Map([['a',1000]]),inTransit:new Map(),reserves:new Map(),accounts:new Map()})
const ops=[{kind:'recordBirths',source:'a',amount:5},{kind:'recordDeaths',source:'a',amount:2},{kind:'recordHarvest',source:'a',amount:500},{kind:'consumeFood',source:'a',amount:1200},{kind:'discardFood',source:'a',amount:20}]
test('atomic demographic and food commit',()=>{const l=make();l.commit('x',ops);assert.equal(l.snapshot().population.get('a'),103);assert.equal(l.snapshot().food.get('a'),280)})
test('shortage rolls back all changes',()=>{const l=make();assert.throws(()=>l.commit('x',[...ops,{kind:'consumeFood',source:'a',amount:281}]));assert.equal(l.snapshot().population.get('a'),100);assert.equal(l.snapshot().food.get('a'),1000)})
test('restored journal prevents duplicate flows',()=>{const l=make();l.commit('x',ops);const restored=ConservationLedger.restore(l.checkpoint());assert.equal(restored.commit('x',ops).duplicate,true);assert.equal(restored.snapshot().population.get('a'),103)})
test('excess deaths and unknown ledger IDs rejected',()=>{const l=make();assert.throws(()=>l.commit('x',[{kind:'recordDeaths',source:'a',amount:101}]));assert.throws(()=>l.commit('y',[{kind:'consumeFood',source:'b',amount:1}]))})
