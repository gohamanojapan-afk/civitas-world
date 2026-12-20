import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,activeTiles:64,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
function validate(e){
 const f=e.foodAccess,a=e.committed.annualFood
 assert.equal(f.unmet,a.unmet);assert.equal(f.tiles,a.shortageTiles);assert.equal(Object.values(f.reasons).reduce((n,r)=>n+r.tiles,0),f.tiles)
 assert.equal(Object.values(f.reasons).reduce((n,r)=>n+BigInt(r.unmet),0n),BigInt(a.unmet))
 assert.ok(BigInt(f.actualImports)<=BigInt(e.committed.tradeFood))
}
const combine=(a,b)=>{for(const [key,v] of Object.entries(b.reasons)){const r=a[key]??={tiles:0,unmet:0n,deaths:0n};r.tiles+=v.tiles;r.unmet+=BigInt(v.unmet);r.deaths+=BigInt(v.foodShortageDeaths)}}
const printable=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{tiles:v.tiles,unmet:v.unmet.toString(),deaths:v.deaths.toString()}]))
test('matched 64-tile diagnostic is read-only across 100 years',async()=>{
 const geo=await loadFixedScenarioGeography(),sampleReferenceRegions=['region:181','region:2761','region:873','region:3086']
 let s=initializeScenarioState(geo,settings,{sampleReferenceRegions}),e,totalTrade=0n,totalUnmet=0n
 const samples=selectPopulationRegions(s.world),counts={},regions={}
 for(let y=1;y<=100;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}});validate(e)
  totalTrade+=BigInt(e.committed.tradeFood);totalUnmet+=BigInt(e.foodAccess.unmet);combine(counts,e.foodAccess)
  for(const r of e.foodAccess.sampleRegions)combine(regions[r.label]??={},r)
  if([1,10,25,50,100].includes(y))console.log(JSON.stringify({foodAccessSample:{scope:'64-matched',year:y,foodAccess:e.foodAccess,population:observePopulationRegions(s,samples).regions.map(r=>[r.label,r.population])}}))
 }
 assert.deepEqual(observePopulationRegions(s,samples).regions.map(r=>r.population),[2403,2326,794,0]);assert.equal(totalTrade,7000000n);assert.equal(totalUnmet,16759724695n)
 console.log(JSON.stringify({foodAccessComplete:{scope:'64-matched',years:100,tiles:s.world.tiles.length,reasons:printable(counts),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,printable(v)])),totalTrade:totalTrade.toString(),totalUnmet:totalUnmet.toString()}}))
})
test('connected Nile and Sahara neighborhoods, three reciprocal geographic steps, 20-year observation',async()=>{
 const geo=await loadFixedScenarioGeography(),{earth,runtime}=geo,starts=['region:873','region:3086'],by=new Map(earth.tiles.map(t=>[t.id,t])),regionByTile=new Map(earth.regions.flatMap(r=>r.tileIds.map(id=>[id,r.id])))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const near=new Set(earth.regions.filter(r=>starts.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)))
 let front=[...near]
 for(let i=0;i<3;i++){const next=[];for(const id of front)for(const t of by.get(id).neighbors){if(!near.has(t)&&by.get(t)?.neighbors.includes(id)&&valid(t)){near.add(t);next.push(t)}}front=next}
 const selected=[...new Set([...near].map(id=>regionByTile.get(id)))].sort(),completeTiles=earth.regions.filter(r=>selected.includes(r.id)).flatMap(r=>r.tileIds.filter(valid))
 let s=initializeScenarioState(geo,{...settings,activeTiles:completeTiles.length+6},{sampleReferenceRegions:selected}),e
 assert.ok([...near].every(id=>s.ledgerCheckpoint.state.population.has(id)));assert.ok(s.world.tiles.length>64)
 const counts={},regions={};let totalTrade=0n,totalUnmet=0n
 for(let y=1;y<=20;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}});validate(e);combine(counts,e.foodAccess)
  totalTrade+=BigInt(e.committed.tradeFood);totalUnmet+=BigInt(e.foodAccess.unmet)
  for(const r of e.foodAccess.sampleRegions)combine(regions[r.label]??={},r)
  if([1,5,10,20].includes(y))console.log(JSON.stringify({foodAccessSample:{scope:'connected-nile-sahara',year:y,tiles:s.world.tiles.length,population:e.committed.population,foodAccess:e.foodAccess}}))
 }
 console.log(JSON.stringify({foodAccessComplete:{scope:'connected-nile-sahara',years:20,tiles:s.world.tiles.length,referenceRegions:selected.length,reasons:printable(counts),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,printable(v)])),totalTrade:totalTrade.toString(),totalUnmet:totalUnmet.toString()}}))
})
