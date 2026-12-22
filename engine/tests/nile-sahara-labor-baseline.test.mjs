import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createLaborCirculationFixture,runLaborCirculationBaseline} from '../../controller/nile-sahara-labor-lab.mjs'
import {advanceScenarioState} from '../../controller/prototype-core.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'

test('NS003 matched starts: identical nonzero physical stocks and closed four-region graph',()=>{
 const a=createLaborCirculationFixture({hiring:false}),b=createLaborCirculationFixture()
 const nonzero=m=>[...m].filter(([,v])=>v!==0).sort()
 for(const k of ['population','food','reserves','industrialInventory','inTransit'])
  assert.deepEqual(nonzero(a.state.ledgerCheckpoint.state[k]),nonzero(b.state.ledgerCheckpoint.state[k]))
 const ids=new Set(a.geo.earth.tiles.map(t=>t.id))
 assert.equal(ids.size,4)
 for(const t of a.geo.earth.tiles)for(const n of t.neighbors)assert.ok(ids.has(n))
})

test('NS003 deterministic annual baseline exercises real employment and existing mining without injected flows',()=>{
 const b=runLaborCirculationBaseline()
 assert.deepEqual(b,runLaborCirculationBaseline())
 for(const run of b.runs)for(const y of run.history.slice(1)){
  assert.equal(y.foodBalanceError,0);assert.equal(y.tradeBalanceError,0)
  assert.equal(y.foodAudit.transitBalanceError,0)
  assert.ok(y.foodAudit.rows.every(x=>x.balanceError===0))
  assert.ok(y.purchasingPowerReconciled)
  assert.ok(y.sectors.find(x=>x.id==='mine').labor.extraction>0)
  assert.ok(y.sectors.find(x=>x.id==='mine').tools.smiths>0)
 }
 const [a,c]=b.runs
 assert.ok(a.history.slice(1).every(y=>!y.workContracts&&!y.jobs.length))
 assert.ok(c.history.some(y=>y.workContracts?.some(x=>x.origin==='workers'&&x.employer==='industry'&&x.wage>0)))
 assert.ok(c.history.some(y=>y.jobs?.some(x=>x.kind==='textile'&&x.wage>0)))
 assert.ok(c.history.some(y=>y.rows.find(x=>x.id==='workers').workerSavings>0))
})

test('NS003 saved annual continuation equals uninterrupted continuation',()=>{
 const {geo,state}=createLaborCirculationFixture()
 const a=advanceScenarioState(state,geo,2)
 const restored=decodeAnnualCheckpoint(encodeAnnualCheckpoint(a))
 const next=advanceScenarioState(a,geo,1),replayed=advanceScenarioState(restored,geo,1)
 assert.equal(encodeAnnualCheckpoint(next),encodeAnnualCheckpoint(replayed))
})

test('browser economics lab static import graph contains no Node-only imports',async()=>{
 const {readFile}=await import('node:fs/promises')
 const visited=new Set()
 async function visit(url){
  if(visited.has(url.href))return
  visited.add(url.href)
  const source=await readFile(url,'utf8')
  for(const m of source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)){
   assert.ok(!m[1].startsWith('node:'),'Node-only browser import: '+url.href+' -> '+m[1])
   if(m[1].startsWith('.'))await visit(new URL(m[1],url))
  }
 }
 await visit(new URL('../../controller/economics-lab.mjs',import.meta.url))
 assert.ok(visited.size>100)
})
