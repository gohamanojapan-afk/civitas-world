import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadFixedScenarioGeography,startScenario,runScenarioYears} from '../../controller/prototype-simulation.mjs'
import {loadAnnualCheckpoint} from '../../controller/annual-checkpoint.mjs'
const geo=await loadFixedScenarioGeography()
test('autonomous fixed-earth simulation: 100 years, restart and deterministic replay',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-auto-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const a=join(dir,'a.json'),b=join(dir,'b.json')
 const initial=await startScenario(a,geo);await startScenario(b,geo)
 await runScenarioYears(a,geo,100)
 await runScenarioYears(b,geo,40)
 const final=await runScenarioYears(b,geo,60)
 assert.deepEqual(final,await loadAnnualCheckpoint(a))
 assert.equal(final.world.year,100);assert.equal(final.ledgerCheckpoint.journal.length,100)
 assert.deepEqual(final.world.tiles.map(t=>t.id),initial.world.tiles.map(t=>t.id))
 assert.equal(final.ledgerCheckpoint.state.reserves.get('ore'),0)
 assert.equal(final.ledgerCheckpoint.state.industrialInventory.get('goods'),100)
 for(const tile of final.world.tiles){assert.equal(tile.annualSocial.peace,100);assert.ok(tile.environment.forest.biomass>50);assert.equal(final.world.entities.populationGroups.filter(g=>g.tileId===tile.id).reduce((a,g)=>a+g.population,0),final.ledgerCheckpoint.state.population.get(tile.id))}
 console.log(JSON.stringify({years:100,tiles:final.world.tiles.length,referenceTiles:geo.earth.tiles.length,population:[...final.ledgerCheckpoint.state.population.values()],events:final.world.annualChronicle.length,goods:final.ledgerCheckpoint.state.industrialInventory.get('goods'),deterministicRestart:true}))
})
test('zero harvest produces observed shortage and endogenous mortality without scripted events',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-shortage-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const p=join(dir,'world.json');await startScenario(p,geo,{potentialYieldPerKm2:0,birthRate:0,baseMortality:0,shortageMortality:.3})
 const final=await runScenarioYears(p,geo,5)
 assert.ok([...final.ledgerCheckpoint.state.population.values()].every(n=>n<100))
 assert.ok(final.world.annualChronicle.some(e=>e.kind==='food-disruption-start'))
 assert.ok(final.world.tiles.every(t=>t.annualSocial.government.governmentSupport<.5))
 assert.equal(new Set(final.world.annualChronicle.map(e=>e.eventId)).size,final.world.annualChronicle.length)
})

test('selected state formation reviews are deterministic and never transfer sovereignty',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-review-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const p=join(dir,'world.json');await startScenario(p,geo,{seed:42,stateFormationReview:true})
 const final=await runScenarioYears(p,geo,100)
 const reviews=final.world.stateFormationReviews??[]
 assert.ok(reviews.length>0)
 assert.equal(new Set(reviews.map(r=>r.tileId)).size,reviews.length)
 for(const r of reviews){assert.equal(r.status,'pending');assert.equal(r.committed,false);assert.equal(r.law.eligible,true);assert.ok(r.draw<r.probability);assert.ok(final.world.annualChronicle.some(e=>e.eventId===r.id&&e.formationCommitted===false))}
 assert.ok(final.world.tiles.every(t=>t.legalOwnerId===null&&t.effectiveControllerId===null))
})

import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const execute=promisify(execFile)
test('prototype CLI initializes advances and reads saved world',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-cli-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const save=join(dir,'world.json'),cli=new URL('../../controller/run-prototype.mjs',import.meta.url)
 const {fileURLToPath}=await import('node:url')
 const run=async(...args)=>JSON.parse((await execute(process.execPath,[fileURLToPath(cli),...args,],{maxBuffer:1<<20})).stdout)
 assert.equal((await run('init',save)).year,0)
 assert.equal((await run('run',save,'2')).year,2)
 const status=await run('status',save);assert.equal(status.year,2);assert.equal(status.tiles.length,2)
})
