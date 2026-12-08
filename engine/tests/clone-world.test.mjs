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
