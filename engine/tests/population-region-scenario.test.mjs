import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../../controller/population-region-observation.mjs'
test('separate 128-active-tile scenario observes fixed samples through 100 years',async()=>{
 const geo=await loadFixedScenarioGeography()
 const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,activeTiles:128,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
 let s=initializeScenarioState(geo,settings)
 const samples=selectPopulationRegions(s.world)
 let previous=observePopulationRegions(s,samples)
 console.log(JSON.stringify({populationSample:{scope:'separate-128-tile',...previous}}))
 for(let y=1;y<=100;y++){
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true})
  const current=observePopulationRegions(s,samples)
  for(let i=0;i<current.regions.length;i++){const r=current.regions[i];assert.equal(r.population,previous.regions[i].population+r.births-r.deaths+r.incoming-r.outgoing)}
  if(y%5===0||y===1||y===26||y===56)console.log(JSON.stringify({populationSample:{scope:'separate-128-tile',...current}}))
  previous=current
 }
})
