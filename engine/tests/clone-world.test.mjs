import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cloneScenarioWorld} from '../../controller/clone-world.mjs'
test('scenario copy matches native clone and detaches all mutable records',()=>{
 const shared={cohorts:[0,0,7],social:{trust:.5}},world={tiles:[shared],entities:{groups:[shared]},history:[{year:1}],optional:undefined,n:-0}
 world.self=world
 const next=cloneScenarioWorld(world)
 assert.deepEqual(next,structuredClone(world));assert.equal(next.tiles[0],next.entities.groups[0]);assert.equal(next.self,next)
 next.tiles[0].cohorts[2]=0;next.history[0].year=9
 assert.equal(world.tiles[0].cohorts[2],7);assert.equal(world.history[0].year,1)
 const special={map:new Map([['a',1n]]),sparse:[,2]};assert.deepEqual(cloneScenarioWorld(special),structuredClone(special))
})

import {sealScenarioChronicle} from '../../controller/clone-world.mjs'
test('opt-in history shares only deeply immutable detached event rows',()=>{
 const shared={ids:['a']},w={year:1,tiles:[shared],annualChronicle:[{eventId:'one',details:shared}]}
 sealScenarioChronicle(w)
 const next=cloneScenarioWorld(w,{shareImmutableHistory:true})
 assert.equal(next.annualChronicle[0],w.annualChronicle[0])
 assert.notEqual(next.annualChronicle,w.annualChronicle)
 assert.notEqual(next.tiles[0],w.tiles[0])
 assert.throws(()=>next.annualChronicle[0].details.ids.push('x'),TypeError)
 next.tiles[0].ids.push('b');next.annualChronicle.push({eventId:'two',details:next.tiles[0]})
 sealScenarioChronicle(next)
 assert.deepEqual(w.annualChronicle[0].details.ids,['a'])
 assert.equal(w.annualChronicle.length,1)
 assert.deepEqual(next.annualChronicle[1].details.ids,['a','b'])
 const ordinary=cloneScenarioWorld(w);ordinary.annualChronicle[0].details.ids.push('c')
 assert.deepEqual(w.annualChronicle[0].details.ids,['a'])
})
