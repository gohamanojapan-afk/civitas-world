import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {industrialProductionProposal as propose} from '../src/engine/industrial-production-proposal.mjs'
const make=()=>new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map(),accounts:new Map(),industrialInventory:new Map([['ore',10],['steel',0],['tools',0]])})
const recipe={id:'steel',potential:10,facility:10,laborLimit:10,transportLimit:10,fundingLimit:10,inputs:[{id:'ore',perBatch:2}],outputs:[{id:'steel',perBatch:1}]}
const downstream={...recipe,id:'tools',inputs:[{id:'steel',perBatch:2}],outputs:[{id:'tools',perBatch:1}]}
test('shared raw materials allocated only once',()=>{const l=make(),p=propose(l.snapshot(),[recipe,{...recipe,id:'second'}]);assert.deepEqual(p.results.map(x=>x.batches),[5,0]);assert.equal(l.snapshot().industrialInventory.get('ore'),10);l.commit('x',p.operations);assert.deepEqual(l.snapshot(),p.next);assert.equal(l.commit('x',p.operations).duplicate,true)})
test('upstream supply and downstream bottleneck',()=>{const p=propose(make().snapshot(),[recipe,downstream]);assert.deepEqual(p.results.map(x=>x.batches),[5,2]);assert.equal(p.next.industrialInventory.get('steel'),1);assert.equal(p.next.industrialInventory.get('tools'),2)})
test('funding and transport constrain integer batches',()=>{assert.equal(propose(make().snapshot(),[{...recipe,fundingLimit:2.9,transportLimit:4}]).results[0].batches,2)})
test('invalid recipe leaves original unchanged',()=>{const l=make();assert.throws(()=>propose(l.snapshot(),[recipe,{...downstream,outputs:[{id:'missing',perBatch:1}]}]));assert.equal(l.snapshot().industrialInventory.get('ore'),10)})
test('output cannot fund own opening input',()=>{const p=propose(make().snapshot(),[{...recipe,inputs:[{id:'steel',perBatch:1}]}]);assert.equal(p.results[0].batches,0)})
