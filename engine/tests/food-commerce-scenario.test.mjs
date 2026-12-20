import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
test('100-year matched actual geographic regions: stock-only, forecast, network',async()=>{
 const geo=await loadFixedScenarioGeography(),sampleReferenceRegions=['region:181','region:2761','region:873','region:3086']
 const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,activeTiles:64,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
 for(const arm of ['legacy','need-aware','network']){
  let s=initializeScenarioState(geo,{...settings,foodCommercePolicy:arm},{sampleReferenceRegions}),emergence
  const samples=selectPopulationRegions(s.world)
  assert.deepEqual(samples.map(r=>r.referenceRegionId),sampleReferenceRegions)
  let prev=observePopulationRegions(s,samples)
  assert.deepEqual(prev.regions.map(r=>r.population),[900,900,900,900])
  const totals={unmet:0n,demand:0n,trade:0n,foodDeaths:0n}
  const cumulative=prev.regions.map(()=>({unmet:0n,demand:0n,imports:0n,exports:0n,foodDeaths:0n}))
  for(let y=1;y<=100;y++){
   s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:e=>{emergence=e}})
   const now=observePopulationRegions(s,samples),e=emergence.committed.annualFood
   assert.ok(e);assert.equal(BigInt(e.demand),BigInt(e.consumed)+BigInt(e.unmet))
   totals.unmet+=BigInt(e.unmet);totals.demand+=BigInt(e.demand);totals.trade+=BigInt(emergence.committed.tradeFood);totals.foodDeaths+=BigInt(e.foodShortageDeaths)
   let imports=0n,exports=0n
   for(const t of s.world.tiles){
    const ev=t.annualFoodEvidence;assert.equal(ev.year,y);assert.ok(Object.values(ev).every(v=>Number.isSafeInteger(v)&&v>=0));assert.equal(ev.demand,ev.consumed+ev.unmet)
    imports+=BigInt(ev.imports);exports+=BigInt(ev.exports)
    const pop=s.ledgerCheckpoint.state.population.get(t.id);assert.ok(s.ledgerCheckpoint.state.food.get(t.id)<=Math.floor(pop*s.scenario.settings.dailyEnergy*360*s.scenario.settings.foodStorageYears))
   }
   assert.equal(imports,exports);assert.equal(imports,BigInt(emergence.committed.tradeFood))
   if(arm==='network'){const a=emergence.barter.commerce;assert.ok(BigInt(a.handlingUsed)<=BigInt(a.handlingBudget));assert.ok(BigInt(a.forecastDeficitAfter)<=BigInt(a.forecastDeficitBefore))}
   for(let i=0;i<now.regions.length;i++){
    const r=now.regions[i],c=cumulative[i];assert.equal(r.population,prev.regions[i].population+r.births-r.deaths+r.incoming-r.outgoing);assert.equal(r.deaths,r.naturalDeaths+r.shortageDeaths+r.warDeaths);assert.ok(r.settlementPopulation<=r.population)
    c.unmet+=BigInt(r.foodUnmet);c.demand+=BigInt(r.foodDemand);c.imports+=BigInt(r.foodImports);c.exports+=BigInt(r.foodExports);c.foodDeaths+=BigInt(r.shortageDeaths)
   }
   if([1,5,10,25,50,100].includes(y))console.log(JSON.stringify({commerceSample:{arm,year:y,regions:now.regions,world:{population:emergence.committed.population,annualFood:e,trade:emergence.committed.tradeFood,entities:emergence.committed.entityCounts}}}))
   prev=now
  }
  const str=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.toString()]))
  console.log(JSON.stringify({commerceComplete:{arm,tiles:s.world.tiles.length,totals:str(totals),regions:prev.regions.map((r,i)=>({label:r.label,population:r.population,...str(cumulative[i])})),entities:emergence.committed.entityCounts}}))
 }
})
