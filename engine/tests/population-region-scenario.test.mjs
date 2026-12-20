import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
test('same geography and seed: legacy, age only, storage and labor-limited correction, 100 years',async()=>{
 const geo=await loadFixedScenarioGeography()
 const settings={foodCommercePolicy:'legacy',vitalRatesPolicy:'legacy',waterSupplyPolicy:'rain-only',international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,activeTiles:128,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
 const arms=[['legacy',{initialAgeProfile:'founders20',foodStoragePolicy:'legacy',farmAreaPolicy:'fixed'}],['age-only',{foodStoragePolicy:'legacy',farmAreaPolicy:'fixed'}],['age-and-storage',{farmAreaPolicy:'fixed'}],['corrected',{}]]
 for(const [arm,overrides] of arms){
 let s=initializeScenarioState(geo,{...settings,...overrides})
 const samples=selectPopulationRegions(s.world)
 let previous=observePopulationRegions(s,samples)
 console.log(JSON.stringify({populationSample:{scope:'separate-128-tile',arm,...previous}}))
 for(let y=1;y<=100;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true})
  const current=observePopulationRegions(s,samples)
  for(let i=0;i<current.regions.length;i++){const r=current.regions[i];assert.equal(r.population,previous.regions[i].population+r.births-r.deaths+r.incoming-r.outgoing)}
  if(arm==='age-and-storage'||arm==='corrected')for(const [id,pop] of s.ledgerCheckpoint.state.population)assert.ok(s.ledgerCheckpoint.state.food.get(id)<=Math.floor(pop*s.scenario.settings.dailyEnergy*360*s.scenario.settings.foodStorageYears))
  if(y%5===0||y===1||y===26||y===56)console.log(JSON.stringify({populationSample:{scope:'separate-128-tile',arm,...current}}))
  previous=current
 }
 if(arm==='legacy')assert.deepEqual(previous.regions.map(r=>r.population),[266,285,241,254]) // exact Batch 231 same-seed control
 if(arm==='corrected')assert.deepEqual(previous.regions.map(r=>r.population),[190,206,2,0]) // exact Batch 232 same-seed control
 }
})
