import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
import {planPublicRiverIrrigation} from '../../controller/prototype-river-irrigation.mjs'
// Target the actual four complete reference regions used in the global
// observations, instead of distant substitutes in a sparse longitude sample.
// This is a separate bounded scenario, not a checkpoint of the full world.
test('actual reference-region 100-year matched controls: batch 232, age rates, age rates plus river irrigation',async()=>{
 const geo=await loadFixedScenarioGeography(),sampleReferenceRegions=['region:181','region:2761','region:873','region:3086']
 const settings={foodCommercePolicy:'legacy',international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,activeTiles:64,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
 const arms=[['batch232',{vitalRatesPolicy:'legacy',waterSupplyPolicy:'rain-only'}],['vital-rates',{waterSupplyPolicy:'rain-only'}],['vital-and-irrigation',{}]]
 for(const [arm,overrides] of arms){
  let s=initializeScenarioState(geo,{...settings,...overrides},{sampleReferenceRegions})
  const samples=selectPopulationRegions(s.world)
  assert.deepEqual(samples.map(r=>r.referenceRegionId),sampleReferenceRegions);assert.ok(samples.every(r=>r.tileIds.length===9))
  let previous=observePopulationRegions(s,samples)
  assert.deepEqual(previous.regions.map(r=>r.population),[900,900,900,900])
  console.log(JSON.stringify({populationSample:{scope:'targeted-64-tile',arm,...previous}}))
  for(let y=1;y<=100;y++){
   s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true})
   const current=observePopulationRegions(s,samples)
   for(let i=0;i<current.regions.length;i++){const r=current.regions[i];assert.equal(r.population,previous.regions[i].population+r.births-r.deaths+r.incoming-r.outgoing);assert.equal(r.deaths,r.naturalDeaths+r.shortageDeaths+r.warDeaths)}
   for(const [id,pop] of s.ledgerCheckpoint.state.population)assert.ok(s.ledgerCheckpoint.state.food.get(id)<=Math.floor(pop*s.scenario.settings.dailyEnergy*360*s.scenario.settings.foodStorageYears))
   if(y===1&&arm==='vital-and-irrigation'){
    const nile=current.regions[2],desert=current.regions[3]
    assert.ok(nile.riverContactTiles>0&&nile.irrigationWater>0,'Nile actual contact must enable limited irrigation')
    assert.equal(desert.irrigationWater,0,'Sahara reference region must not receive invented river water')
   }
   if(y===1||y%5===0||y===26||y===56)console.log(JSON.stringify({populationSample:{scope:'targeted-64-tile',arm,...current}}))
   previous=current
  }
 }
})
