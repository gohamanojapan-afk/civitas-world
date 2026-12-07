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
 const p=join(dir,'world.json');await startScenario(p,geo,{seed:42,stateFormationReview:true,majorEvents:false})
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

test('major events commit actual state and religion and party registries on expanded geography',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-effects-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const p=join(dir,'world.json');await startScenario(p,geo,{activeTiles:12})
 const final=await runScenarioYears(p,geo,100),w=final.world
 assert.equal(w.tiles.length,12);assert.ok(w.entities.nations?.length>0&&w.entities.religions?.length>0&&w.entities.parties?.length>0)
 for(const n of w.entities.nations){const tile=w.tiles.find(t=>t.id===n.tileIds[0]);assert.equal(tile.legalOwnerId,n.id);assert.equal(tile.effectiveControllerId,n.id);assert.ok(w.entities.governments.some(g=>g.id===n.governmentId&&g.stateId===n.id))}
 assert.ok(w.annualChronicle.some(e=>e.kind==='state-formed'));assert.ok(w.annualChronicle.some(e=>e.kind==='religion-formed'&&e.automaticConversion===false))
 assert.ok(w.annualChronicle.some(e=>e.kind==='party-formed'&&e.governmentChanged===false))
 assert.deepEqual(await loadAnnualCheckpoint(p),final)
 console.log(JSON.stringify({activeTiles:w.tiles.length,years:w.year,nations:w.entities.nations.length,religions:w.entities.religions.length,parties:w.entities.parties.length}))
})

import {createHash} from 'node:crypto'
import {seededScenarioDraw} from '../../controller/seeded-draw.mjs'
import {advanceScenarioState,initializeScenarioState} from '../../controller/prototype-core.mjs'
test('portable seeded draws exactly match original Node SHA256',()=>{
 for(const parts of [[42,1,'hex:42','birth'],[0,100,'宗教','a'.repeat(200)],[],[4294967295,1000,'group:0:female','death:75']])assert.equal(seededScenarioDraw(...parts),createHash('sha256').update(JSON.stringify(parts)).digest().readUInt32BE(0)/4294967296)
})
test('portable browser core and file-backed Node runtime yield identical state',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-portable-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const p=join(dir,'world.json'),initial=await startScenario(p,geo,{activeTiles:4})
 const expected=advanceScenarioState(initial,geo,20)
 assert.deepEqual(await runScenarioYears(p,geo,20),expected)
 assert.equal(initial.world.year,0)
})

import {validatePrototypePoliticalState} from '../../controller/prototype-effects.mjs'
test('128 active tiles advance 20 years; registry and population identities remain valid',()=>{
 const s=initializeScenarioState(geo,{activeTiles:128}),next=advanceScenarioState(s,geo,20)
 assert.equal(next.world.tiles.length,128);assert.equal(next.world.year,20);assert.equal(next.ledgerCheckpoint.journal.length,20)
 validatePrototypePoliticalState(next.world)
 assert.equal(next.world.entities.populationGroups.length,256)
 assert.equal(s.world.year,0)
 console.log(JSON.stringify({activeTiles:128,years:20,nations:next.world.entities.nations?.length??0,events:next.world.annualChronicle.length}))
})
test('political change retains state identity and old government history',()=>{
 const s=initializeScenarioState(geo,{activeTiles:12}),next=advanceScenarioState(s,geo,150)
 const events=next.world.annualChronicle.filter(e=>e.kind==='government-changed')
 assert.ok(events.length>0)
 for(const e of events){const old=next.world.entities.governments.find(g=>g.id===e.predecessorId),successor=next.world.entities.governments.find(g=>g.id===e.successorId);assert.equal(old.status,'ended');assert.equal(old.stateId,successor.stateId);assert.equal(e.sovereigntyChanged,false);assert.ok(next.world.annualChronicle.some(a=>a.kind==='revolution-attempt'&&a.start===e.start&&a.succeeded&&a.subjectIds.includes(old.id)))}
 validatePrototypePoliticalState(next.world)
 const corrupt=structuredClone(next.world);corrupt.entities.nations[0].governmentId='missing';assert.throws(()=>validatePrototypePoliticalState(corrupt),/local state/)
 console.log(JSON.stringify({years:150,governmentChanges:events.length,attempts:next.world.annualChronicle.filter(e=>e.kind==='revolution-attempt').length}))
})
