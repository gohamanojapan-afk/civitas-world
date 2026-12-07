import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {saveConservationCheckpoint,loadConservationCheckpoint} from '../src/engine/conservation-storage.mjs'
const make=()=>new ConservationLedger({population:new Map(),food:new Map(),inTransit:new Map(),reserves:new Map([['ore',100]]),accounts:new Map(),industrialInventory:new Map([['ore',0],['steel',10]])})
const ops=[{kind:'extractResource',source:'ore',amount:20},{kind:'industrialStockFlow',source:'ore',produced:20,consumed:15,discarded:0},{kind:'industrialStockFlow',source:'steel',produced:10,consumed:0,discarded:1}]
test('resource extraction and material conversion settle together',()=>{const l=make();l.commit('production',ops);assert.equal(l.snapshot().reserves.get('ore'),80);assert.equal(l.snapshot().industrialInventory.get('ore'),5);assert.equal(l.snapshot().industrialInventory.get('steel'),19)})
test('shared raw material cannot be overallocated',()=>{const l=make(),before=l.snapshot();assert.throws(()=>l.commit('x',[...ops,{kind:'industrialStockFlow',source:'ore',produced:0,consumed:6,discarded:0}]));assert.deepEqual(l.snapshot(),before)})
test('industrial checkpoint preserves journal and inventories',async()=>{const l=make();l.commit('x',ops);const dir=await mkdtemp(join(tmpdir(),'civitas-industry-'));try{const path=join(dir,'checkpoint.json');await saveConservationCheckpoint(path,l);const restored=await loadConservationCheckpoint(path);assert.deepEqual(restored.snapshot(),l.snapshot());assert.equal(restored.commit('x',ops).duplicate,true)}finally{await rm(dir,{recursive:true,force:true})}})
test('unknown inventory rejected',()=>assert.throws(()=>make().commit('x',[{...ops[1],source:'unknown'}])))
