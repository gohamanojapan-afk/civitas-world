import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {shortestConnectingPath,deriveNileSaharaScope,projectNileSaharaGeography,initializeNileSaharaRelease} from '../../controller/nile-sahara-scope.mjs'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {validateAnnualState} from '../../controller/annual-state-validation.mjs'

test('minimum corridor respects actual adjacency and deterministic tie-breaking',()=>{
 const edges={a:['c','b'],b:['a','d'],c:['a','d'],d:['b','c','e'],e:['d'],f:[]}
 assert.deepEqual(shortestConnectingPath(['a'],['e'],id=>edges[id]),['a','b','d','e'])
 assert.equal(shortestConnectingPath(['a'],['f'],id=>edges[id]),null)
 assert.deepEqual(shortestConnectingPath(['a','d'],['e'],id=>edges[id]),['d','e'])
})

test('fixed Earth scope freezes old cells and connected candidate; closed initialization never samples external genesis',async()=>{
 const full=await loadFixedScenarioGeography(),scope=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-scope-v1.json',import.meta.url),'utf8'))
 assert.deepEqual(deriveNileSaharaScope(full),scope)
 for(const variant of ['local-197','connected-216']){
  const local=projectNileSaharaGeography(full,scope,variant),ids=new Set(local.earth.tiles.map(t=>t.id))
  assert.equal(ids.size,variant==='connected-216'?216:197)
  const expected=variant==='connected-216'?scope.connectedCandidate.tileIds:scope.historical.localTileIds
  assert.deepEqual([...ids].sort(),expected)
  const outside=scope.historical.externalGenesis[0].id
  assert.throws(()=>local.runtime.tile(outside),/outside/)
  assert.ok(full.runtime.tile(outside))
  for(const t of local.earth.tiles){
   assert.ok(t.neighbors.every(n=>ids.has(n)&&local.earth.tiles.find(x=>x.id===n).neighbors.includes(t.id)))
   assert.ok(t.neighbors.every(n=>full.earth.tiles.find(x=>x.id===t.id).neighbors.includes(n)))
  }
  const state=initializeScenarioState(local,{activeTiles:ids.size,seed:42,genesis:true,international:true,globalSpread:false,initialOre:0,annualExtraction:0,majorEvents:false})
  validateAnnualState(state)
  assert.deepEqual(state.world.tiles.map(t=>t.id).sort(),expected)
  assert.equal(state.world.entities.civilizations.length,6)
  assert.ok(state.world.entities.civilizations.every(c=>ids.has(c.originTileId)))
  assert.throws(()=>planScenarioYear(state,full),/scenario geography mismatch/)
  assert.ok([...state.ledgerCheckpoint.state.population.keys()].every(id=>ids.has(id)))
 }
 assert.throws(()=>projectNileSaharaGeography(full,scope,'historical-203'),/explicit local scope/)
 const release=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-release-v1.json',import.meta.url),'utf8'))
 const {state,geography}=initializeNileSaharaRelease(full,scope,release)
 validateAnnualState(state)
 assert.equal(state.world.year,0)
 assert.equal(state.world.tiles.length,216)
 assert.equal([...state.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0),21600)
 assert.equal([...state.ledgerCheckpoint.state.reserves.values()].reduce((a,b)=>a+b,0),0)
 assert.equal(state.scenario.referenceSource,geography.earth.source)
 assert.ok(state.world.entities.civilizations.every(c=>scope.connectedCandidate.tileIds.includes(c.originTileId)))
 assert.throws(()=>initializeNileSaharaRelease(full,scope,{...release,settings:{...release.settings,globalSpread:true}}),/invalid release configuration/)
})
