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
test('political change retains state identity and old government history',async t=>{
 // A controlled starting scenario, not a scripted event: an existing
 // local government and opposition, with shortage and low legitimacy.
 // Choose fixed draws to cover the success and failure branches of the
 // unchanged numerical hazard and the separate provisional outcome.
 const dir=await mkdtemp(join(tmpdir(),'civitas-revolution-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const {initializeAnnualCheckpoint}=await import('../../controller/annual-checkpoint.mjs')
 for(const succeeds of [true,false]){
  const s=initializeScenarioState(geo,{seed:0,potentialYieldPerKm2:0,birthRate:0,baseMortality:0,shortageMortality:0})
  const tile=s.world.tiles[0],profile=tile.annualSocial
  tile.legalOwnerId='fixture-state';tile.effectiveControllerId='fixture-state'
  s.world.entities.nations=[{id:'fixture-state',foundingYear:0,tileIds:[tile.id],governmentId:'fixture-government',structure:'local-state',status:'active'}]
  s.world.entities.governments=[{id:'fixture-government',stateId:'fixture-state',formedYear:0,regime:'unspecified',status:'active'}]
  s.world.entities.parties=[{id:'fixture-party',originTileId:tile.id,stateId:'fixture-state',formedYear:0,status:'active'}]
  s.world.entities.religions=[{id:'fixture-religion',originTileId:tile.id,formedYear:0,doctrine:Array(12).fill(50),status:'active'}]
  profile.support=[.1,.9];profile.social=Array(6).fill(.9);profile.government.performanceLegitimacy=.1;profile.government.institutionTrust=.1
  // Other eligible events compete with revolution. Find a deterministic draw
  // against the actual combined law, not a hard-coded interval.
  let found=false
  for(let seed=0;seed<10000;seed++){
   const outcome=seededScenarioDraw(seed,1,tile.id,'revolution-outcome');if(succeeds?outcome>=.5:outcome<=.99)continue
   s.world.seed=seed;s.scenario.settings.seed=seed
   const trial=advanceScenarioState(s,geo,1)
   if(trial.world.annualChronicle.some(e=>e.kind==='revolution-attempt'&&e.subjectIds.includes('fixture-state')&&e.succeeded===succeeds)){found=true;break}
  }
  assert.ok(found,'deterministic competing-event fixture')
  const p=join(dir,String(succeeds)+'.json');await initializeAnnualCheckpoint(p,s)
  const next=await runScenarioYears(p,geo,1),w=next.world
  const attempt=w.annualChronicle.find(e=>e.kind==='revolution-attempt'&&e.subjectIds.includes('fixture-state'))
  assert.ok(attempt);assert.equal(attempt.succeeded,succeeds)
  const e=w.annualChronicle.find(e=>e.kind==='government-changed'&&e.subjectIds.includes('fixture-state'))
  const nation=w.entities.nations.find(n=>n.id==='fixture-state'),old=w.entities.governments.find(g=>g.id==='fixture-government')
  assert.equal(w.tiles[0].legalOwnerId,'fixture-state')
  if(succeeds){assert.ok(e);const successor=w.entities.governments.find(g=>g.id===e.successorId);assert.equal(old.status,'ended');assert.equal(old.stateId,successor.stateId);assert.equal(nation.governmentId,successor.id);assert.equal(e.sovereigntyChanged,false)}
  else{assert.equal(e,undefined);assert.equal(old.status,'active');assert.equal(nation.governmentId,old.id)}
  validatePrototypePoliticalState(w);assert.deepEqual(await loadAnnualCheckpoint(p),next)
  const corrupt=structuredClone(w);corrupt.entities.nations[0].governmentId='missing';assert.throws(()=>validatePrototypePoliticalState(corrupt),/local state/)
 }
 console.log(JSON.stringify({governmentTransition:'success and failure verified through stored annual controller',preservedStateIdentity:true}))
})

test('batched checkpoint runner preserves annual results and reports separated timings',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-batch-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const a=join(dir,'annual.json'),b=join(dir,'batch.json'),profiles=[]
 await startScenario(a,geo,{activeTiles:12,seed:42})
 await startScenario(b,geo,{activeTiles:12,seed:42})
 const yearly=await runScenarioYears(a,geo,7)
 const batched=await runScenarioYears(b,geo,7,{checkpointEvery:3,onProfile:p=>profiles.push(p)})
 assert.deepEqual(batched,yearly);assert.deepEqual(await loadAnnualCheckpoint(b),yearly)
 assert.deepEqual(profiles.map(p=>p.years),[3,3,1])
 for(const p of profiles)for(const k of ['loadMs','planMs','commitMs','saveMs'])assert.ok(Number.isFinite(p[k])&&p[k]>=0)
 await assert.rejects(runScenarioYears(b,geo,1,{checkpointEvery:0}),/positive checkpoint/)
})
test('failed late year in a batch leaves the durable opening checkpoint intact',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'civitas-batch-rollback-'));t.after(()=>rm(dir,{recursive:true,force:true}))
 const p=join(dir,'world.json'),initial=await startScenario(p,geo)
 const {commitStoredAnnualBatch}=await import('../../controller/annual-checkpoint.mjs')
 const {planScenarioYear}=await import('../../controller/prototype-core.mjs')
 await assert.rejects(commitStoredAnnualBatch(p,3,s=>{if(s.world.year===2)throw Error('late failure');return planScenarioYear(s,geo)}),/late failure/)
 assert.deepEqual(await loadAnnualCheckpoint(p),initial)
})

test('opt-in emergence diagnostics leave fixed-seed committed state exactly unchanged across ticks',()=>{
 const s=initializeScenarioState(geo,{seed:42,activeTiles:12,international:true,domesticTrade:true,communityTrade:true,communityEnterprise:true,commodityMoney:true,commodityBanking:true})
 const reports=[],ordinary=advanceScenarioState(s,geo,4)
 const observed=advanceScenarioState(s,geo,4,{onEmergence:d=>reports.push(d)})
 assert.deepEqual(observed,ordinary)
 assert.deepEqual(reports.map(d=>d.year),[1,2,3,4])
 for(const d of reports)for(const c of [d.finance.enterprise,d.finance.bank.formation,d.finance.bank.renewal])assert.equal(c.evaluated,Object.values(c.outcomes).reduce((a,b)=>a+b,0))
 for(const d of reports){
  assert.equal(d.schema,'civitas-emergence-v2')
  assert.equal(Object.values(d.barter.direct).reduce((n,r)=>n+(r.outcomes.exchanged??0),0)+(d.barter.transit.outcomes.exchanged??0),d.committed.tradeExchanges)
  assert.equal(Object.values(d.barter.goods.closing.distribution).reduce((a,b)=>a+b,0),observed.world.tiles.length)
 }
 assert.equal(reports.at(-1).committed.population,[...observed.ledgerCheckpoint.state.population.values()].reduce((a,b)=>a+BigInt(b),0n).toString())
 assert.equal(s.world.year,0)
})
