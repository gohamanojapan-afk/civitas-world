import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {shortestConnectingPath,tileCenterHull,pointInsideCenterHull,deriveNileSaharaScope,deriveNileSaharaAreaScope,projectNileSaharaGeography,initializeNileSaharaRelease} from '../../controller/nile-sahara-scope.mjs'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,planScenarioYear} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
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


test('area hull includes interior and boundary centers, not isolated exterior cells',()=>{
 const p=[{id:'d',lon:3,lat:3},{id:'b',lon:3,lat:0},{id:'a',lon:0,lat:0},{id:'c',lon:0,lat:3},{id:'inside',lon:1,lat:2}]
 const h=tileCenterHull(p)
 assert.deepEqual(h.map(t=>t.id),['a','b','d','c'])
 assert.deepEqual(tileCenterHull([...p].reverse()),h)
 for(const x of p)assert.ok(pointInsideCenterHull(x,h))
 assert.ok(!pointInsideCenterHull({lon:4,lat:2},h))
})

test('approved 457-tile area exactly reproduces fixed IDs and preserves all in-scope geographic edges',async()=>{
 const full=await loadFixedScenarioGeography()
 const v1=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-scope-v1.json',import.meta.url),'utf8'))
 const scope=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-scope-v2.json',import.meta.url),'utf8'))
 assert.deepEqual(deriveNileSaharaAreaScope(full),scope)
 for(const key of ['historical','localComponents','corridor','connectedCandidate'])assert.deepEqual(scope[key],v1[key])
 const release=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-release-v2.json',import.meta.url),'utf8'))
 const {state,geography}=initializeNileSaharaRelease(full,scope,release)
 const ids=new Set(scope.areaCandidate.tileIds),by=new Map(full.earth.tiles.map(t=>[t.id,t]))
 assert.equal(ids.size,457)
 assert.equal(scope.areaCandidate.addedTileIds.length,260)
 assert.equal(scope.areaCandidate.referenceRegions.length,63)
 assert.equal(scope.areaCandidate.componentCount,1)
 assert.ok(scope.historical.localTileIds.every(id=>ids.has(id)))
 assert.ok(scope.connectedCandidate.tileIds.every(id=>ids.has(id)))
 assert.ok(scope.historical.externalGenesis.every(t=>!ids.has(t.id)))
 for(const t of geography.earth.tiles){
  const expected=by.get(t.id).neighbors.filter(n=>ids.has(n)&&by.get(n).neighbors.includes(t.id)).sort()
  assert.deepEqual(t.neighbors,expected)
 }
 validateAnnualState(state)
 assert.equal(state.world.year,0)
 assert.deepEqual(state.world.tiles.map(t=>t.id).sort(),scope.areaCandidate.tileIds)
 assert.ok(state.world.entities.civilizations.every(c=>ids.has(c.originTileId)))
 assert.equal(state.world.entities.civilizations.length,6)
 assert.equal([...state.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+b,0),45700)
 assert.equal([...state.ledgerCheckpoint.state.reserves.values()].reduce((a,b)=>a+b,0),0)
 assert.ok([...state.ledgerCheckpoint.state.food.keys()].every(id=>ids.has(id)))
 const restored=decodeAnnualCheckpoint(encodeAnnualCheckpoint(state))
 assert.equal(encodeAnnualCheckpoint(restored),encodeAnnualCheckpoint(state))
 assert.throws(()=>planScenarioYear(restored,full),/scenario geography mismatch/)
 const smaller=projectNileSaharaGeography(full,v1,'connected-216')
 assert.throws(()=>planScenarioYear(restored,smaller),/scenario geography mismatch/)
 assert.throws(()=>projectNileSaharaGeography(full,v1,'area-457'),/explicit local scope/)
})
