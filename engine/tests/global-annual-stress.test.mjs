import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ConservationLedger} from '../src/engine/conservation.mjs'
import {commitAnnualTileAgriculture} from '../../controller/annual-tile-agriculture.mjs'
// Global-size stress test, not historical initialization. Use actual fixed IDs
// and areas with deliberately simple synthetic per-tile initial conditions.
test('all 29136 permanent tiles advance two consecutive annual transactions',()=>{
 const earth=JSON.parse(readFileSync(new URL('../../world/data/earth-v1.json',import.meta.url),'utf8'))
 assert.equal(earth.tiles.length,29136)
 const tiles=earth.tiles.map(t=>({id:t.id,areaKm2:t.areaKm2,environment:{fertility:.5}})),ids=tiles.map(t=>t.id)
 const ledger=new ConservationLedger({population:new Map(ids.map(id=>[id,1])),food:new Map(ids.map(id=>[id,0])),inTransit:new Map(),reserves:new Map(),accounts:new Map()})
 let state={world:{year:0,tiles},ledgerCheckpoint:ledger.checkpoint()}
 const requests=tiles.map(t=>({id:t.id,input:{area:t.areaKm2*.001,potentialYield:1000,temperatureSuitability:1,waterAvailable:1,waterDemand:1,inputs:{labor:1,seed:1,energy:1,materials:1},imports:0,exports:0,reserveRelease:0,loss:0,days:360,dailyEnergy:1},soil:{improvement:0,degradation:0},realized:{births:0,deaths:0,discarded:0}}))
 for(let year=0;year<2;year++){
  const result=commitAnnualTileAgriculture(state,year,requests);state=result.state
  assert.equal(state.world.year,year+1);assert.equal(result.proposals.length,29136)
  assert.equal(state.ledgerCheckpoint.state.population.size,29136);assert.equal([...state.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0),29136)
  assert.ok([...state.ledgerCheckpoint.state.food.values()].every(n=>Number.isSafeInteger(n)&&n>=0))
  assert.deepEqual(state.world.tiles.map(t=>t.id),ids)
  assert.equal(state.ledgerCheckpoint.journal.length,year+1)
  assert.ok(state.world.tiles.every(t=>Math.abs(t.environment.fertility-(1-.5*Math.exp(-.01*(year+1))))<1e-10))
 }
 console.log(JSON.stringify({scope:'global-size annual in-memory agricultural/soil stress test',tiles:ids.length,years:state.world.year,population:29136,transactions:state.ledgerCheckpoint.journal.length}))
})
