import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {shareResource,replenishBiomass,populationAfterEcology} from '../src/models/ecosystem.mjs'
import {deriveEcologyHabitat,initializeEcology,stepEcology,simulateEcology,ecologyWindow,guilds} from '../../controller/dawn-ecology.mjs'
const ref=({rain=100,river=true}={})=>({climate:{annualPrecipitationMm:rain,annualTemperatureC:22,monthlyPrecipitationMm:Array(12).fill(rain/12)},surfaceFractions:{landFraction:1},landcover:{modernLandCoverFractions:{bare:1}},hydrography:{riverIds:river?['r']:[],lakeIds:[]}})
const habitat=(options)=>deriveEcologyHabitat({id:'test',areaKm2:1000,lat:26,lon:32},ref(options))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' != '+b)
test('resources allocated proportionally without duplicating food',()=>{
 assert.deepEqual(shareResource(6,[6,3]),[4,2])
 assert.deepEqual(shareResource(12,[6,3]),[6,3])
 assert.equal(replenishBiomass(40,100,.5),30)
 assert.throws(()=>populationAfterEcology({opening:1,births:0,naturalDeaths:1,stressDeaths:1,predated:0}))
})
test('DC001 river proxy distinguishes Nile from rainless desert',()=>{
 const wet=habitat({rain:0,river:true}),dry=habitat({rain:0,river:false})
 assert.ok(wet.capacity.grass>0);assert.equal(dry.capacity.grass,0)
 assert.equal(dry.water,0);assert.ok(wet.regeneration.every(x=>x>0))
 assert.throws(()=>deriveEcologyHabitat({id:'x',areaKm2:1},{}))
})
test('plant resource and animal flow accounting each quarter, including actual predation',()=>{
 const h=habitat(),initial=initializeEcology(h);let s=initial,kill=0
 for(let i=0;i<1200;i++){
  const r=stepEcology(h,s)
  for(const p of Object.keys(s.plants)){
   close(s.plants[p]+r.evidence.growth[p]-r.evidence.plantConsumed[p],r.state.plants[p])
   assert.ok(r.state.plants[p]>=0&&r.state.plants[p]<=h.capacity[p])
  }
  const gRows=r.evidence.animals
  close(Object.values(r.evidence.plantConsumed).reduce((a,b)=>a+b,0),guilds.filter(g=>g.type==='herbivore').reduce((n,g)=>n+gRows[g.id].intakeKg,0))
  close(Object.values(r.evidence.carcass).reduce((a,b)=>a+b.consumedKg,0),guilds.filter(g=>g.type==='carnivore').reduce((n,g)=>n+gRows[g.id].intakeKg,0))
  for(const g of guilds){
   const x=gRows[g.id];assert.equal(x.opening+x.births-x.naturalDeaths-x.stressDeaths-x.predated,x.closing)
   assert.ok(Number.isSafeInteger(x.closing)&&x.closing>=0)
   assert.ok(x.intakeKg<=x.opening*g.foodKg+1e-7)
   if(g.type==='herbivore'){
    const c=r.evidence.carcass[g.id];close(c.producedKg,x.predated*g.carcassKg);assert.ok(c.consumedKg<=c.producedKg+1e-7);kill+=x.predated
   }
  }
  s=r.state
 }
 assert.ok(kill>0);assert.deepEqual(initial,initializeEcology(h))
})
test('zero prey cannot create predator food, extinct animals are not spontaneously seeded',()=>{
 const h=habitat(),s=initializeEcology(h)
 for(const g of guilds)s.animals[g.id]=g.type==='carnivore'?20:0
 const r=stepEcology(h,s)
 for(const g of guilds){assert.equal(r.evidence.animals[g.id].births,0);assert.equal(r.evidence.animals[g.id].intakeKg,0)}
})
test('zero water stays empty across 300 years and other seeds',()=>{
 for(const seed of [42,100]){
  const r=simulateEcology(habitat({rain:0,river:false}),{seed,years:300,seedScale:2})
  assert.ok(r.history.every(x=>Object.values(x.animals).every(n=>n===0)))
 }
})
test('seeded run reproducible, last 100-year diagnostics do not mutate checkpoint',()=>{
 const a=simulateEcology(habitat(),{years:300}),b=simulateEcology(habitat(),{years:300})
 assert.deepEqual(a,b);assert.equal(a.final.quarter,1200);assert.equal(a.history.length,301)
 const s=ecologyWindow(a.history,100)
 for(const g of guilds){const x=s[g.id];assert.ok(x.min<=x.mean&&x.mean<=x.max&&x.cv>=0)}
})
test('saved 5 real in-scope sample histories, head counts and full replay',async()=>{
 const root=new URL('../../',import.meta.url),read=p=>readFile(new URL(p,root),'utf8')
 const summary=JSON.parse(await read('evaluation/dawn-ecology-samples-v1/summary.json')),csv=await read('evaluation/dawn-ecology-samples-v1/history.csv')
 const scope=JSON.parse(await read('world/scenarios/nile-sahara-scope-v2.json'))
 assert.equal(summary.samples.length,5);assert.equal(summary.humans,0)
 assert.equal(createHash('sha256').update(csv).digest('hex'),summary.historySha256)
 assert.equal(csv.trim().split('\n').length,1+5*3*301)
 for(const s of summary.samples){
  assert.ok(scope.areaCandidate.tileIds.includes(s.habitat.id));assert.equal(s.arms.length,3)
  for(const a of s.arms){
   const r=simulateEcology(s.habitat,{years:300,seed:42,seedScale:a.seedScale})
   assert.deepEqual(r.final,a.year300);assert.deepEqual(r.totals,a.totals);assert.deepEqual(ecologyWindow(r.history),a.last100)
   for(const g of guilds)assert.equal(a.initial.animals[g.id]+a.totals[g.id].births-a.totals[g.id].naturalDeaths-a.totals[g.id].stressDeaths-a.totals[g.id].predated,a.year300.animals[g.id])
  }
 }
})
