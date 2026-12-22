import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {deriveEcologyHabitat,stepEcology,guilds} from '../../controller/dawn-ecology.mjs'
import {deriveHabitatPatches,simulateHabitatPatches} from '../../controller/dawn-habitat-patches.mjs'
const h=(rain=100,river=true,area=1000)=>deriveEcologyHabitat({id:'fixture',areaKm2:area,lat:26,lon:32},{climate:{annualPrecipitationMm:rain,annualTemperatureC:22,monthlyPrecipitationMm:Array(12).fill(rain/12)},surfaceFractions:{landFraction:1},landcover:{modernLandCoverFractions:{bare:1}},hydrography:{riverIds:river?['r']:[],lakeIds:[]}})
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' != '+b)
const sum=(xs,fn)=>xs.reduce((n,x)=>n+fn(x),0)
test('patches conserve land and v1 forage footprint; forb area overlaps grass',()=>{
 for(const x of [h(),h(37,false),h(0,false),h(0,true),h(0,false,0)]){
  const ps=deriveHabitatPatches(x);close(sum(ps,p=>p.areaKm2),x.areaKm2)
  close(sum(ps,p=>p.grassAreaKm2),x.grassAreaKm2);close(sum(ps,p=>p.browseAreaKm2),x.browseAreaKm2)
  for(const p of ps){assert.ok(p.grassAreaKm2+p.browseAreaKm2<=p.areaKm2+1e-9);assert.ok(p.areaKm2>0)}
 }
})
test('water subsidy stays local and dry biomass cannot inherit a river subsidy',()=>{
 const x={...h(1),quarterlyRain:[0,0,0,1]},ps=deriveHabitatPatches(x),river=ps.find(p=>p.kind==='river-bank'),dry=ps.find(p=>p.kind==='rain-fed')
 close(river.areaKm2,40);close(river.water,.65+1/240);close(dry.water,1/240)
 assert.ok(dry.regeneration.some((v,i)=>v<river.regeneration[i]))
 assert.ok(sum(ps,p=>p.capacity.grass)<x.capacity.grass)
})
test('rain-fed footprint preserves biomass capacity in no-river control; area shrinks',()=>{
 const x=h(37,false),ps=deriveHabitatPatches(x)
 for(const k of ['grass','browse','forbs'])close(sum(ps,p=>p.capacity[k]),x.capacity[k])
 assert.ok(ps.find(p=>p.kind==='rain-fed').areaKm2<x.areaKm2)
})
test('oasis is opt-in, consumes residual area, cannot exceed it',()=>{
 const x=h(0,false)
 assert.deepEqual(deriveHabitatPatches(x).map(p=>p.kind),['inactive-residual'])
 const ps=deriveHabitatPatches(x,{hypotheticalOasisFraction:.001}),o=ps.find(p=>p.kind==='hypothetical-oasis')
 close(o.areaKm2,1);close(sum(ps,p=>p.areaKm2),1000);assert.ok(o.capacity.grass>0)
 assert.throws(()=>deriveHabitatPatches(h(),{hypotheticalOasisFraction:1}))
 assert.throws(()=>deriveHabitatPatches(x,{hypotheticalOasisFraction:-.1}))
})
test('closed patches conserve individuals and plants, zero forage cannot recruit animals',()=>{
 const r=simulateHabitatPatches(h(),{years:300})
 for(const p of r.runs){
  let state=p.history[0]
  for(let i=0;i<1200;i++){
   const {state:next,evidence:e}=stepEcology(p.habitat,state)
   for(const k of Object.keys(state.plants))close(state.plants[k]+e.growth[k]-e.plantConsumed[k],next.plants[k])
   for(const g of guilds){const a=e.animals[g.id];assert.equal(a.opening+a.births-a.naturalDeaths-a.stressDeaths-a.predated,a.closing)}
   state=next
  }
  assert.deepEqual(state,p.final)
  if(p.habitat.kind==='inactive-residual')assert.ok(p.history.every(y=>Object.values(y.animals).every(n=>n===0)))
 }
 for(const g of guilds){const k=g.id,t=r.totals[k];assert.equal(r.history[0].animals[k]+t.births-t.naturalDeaths-t.stressDeaths-t.predated,r.final.animals[k]);assert.equal(r.final.animals[k],sum(r.runs,p=>p.final.animals[k]))}
})
test('waterless desert remains empty; explicit 0.1% oasis can support animals',()=>{
 const x=h(0,false,4800)
 assert.ok(Object.values(simulateHabitatPatches(x).final.animals).every(n=>n===0))
 const r=simulateHabitatPatches(x,{hypotheticalOasisFraction:.001})
 assert.ok(r.final.animals.hare>0)
 assert.deepEqual(r,simulateHabitatPatches(x,{hypotheticalOasisFraction:.001}))
 assert.throws(()=>simulateHabitatPatches(h(0,false,0),{years:0}))
})
test('all 18 saved arms replay exactly and frozen baseline/history hashes match',async()=>{
 const read=p=>readFile(new URL('../../evaluation/'+p,import.meta.url),'utf8')
 const raw=await read('dawn-ecology-samples-v1/summary.json'),baseline=JSON.parse(raw)
 const s=JSON.parse(await read('dawn-habitat-patches-v1/summary.json')),csv=await read('dawn-habitat-patches-v1/history.csv')
 assert.equal(createHash('sha256').update(raw).digest('hex'),s.baselineSha256)
 assert.equal(createHash('sha256').update(csv).digest('hex'),s.historySha256)
 let rowCount=0
 for(const group of [...s.samples,s.sensitivity]){
  const b=baseline.samples.find(x=>x.habitat.id===group.tileId)
  for(const [i,arm] of group.arms.entries()){
   const a=arm.localized??arm
   if(arm.baseline)assert.deepEqual(arm.baseline.year300,b.arms[i].year300)
   const r=simulateHabitatPatches(b.habitat,{years:300,seed:42,seedScale:a.seedScale,hypotheticalOasisFraction:group.hypotheticalOasisFraction??0})
   assert.deepEqual(r.final,a.year300);assert.deepEqual(r.totals,a.totals);assert.deepEqual(r.last100,a.last100)
   for(const [j,p] of r.runs.entries()){assert.deepEqual(p.final,a.patches[j].year300);rowCount+=p.history.length}
  }
 }
 assert.equal(csv.trim().split('\n').length,rowCount+1)
})
