import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {observePopulationRegions,selectPopulationRegions} from '../../controller/population-region-observation.mjs'
import {validateRegionalPriceEvidence} from '../../controller/prototype-regional-prices.mjs'
import {validatePrototypeCarrierHistory} from '../../controller/prototype-local-commerce.mjs'
const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,activeTiles:64,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
function neighborhood(geo){
 const {earth,runtime}=geo,starts=['region:873','region:3086'],by=new Map(earth.tiles.map(t=>[t.id,t])),regionByTile=new Map(earth.regions.flatMap(r=>r.tileIds.map(id=>[id,r.id])))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const near=new Set(earth.regions.filter(r=>starts.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)));let front=[...near]
 for(let i=0;i<3;i++){const next=[];for(const id of front)for(const t of by.get(id).neighbors)if(!near.has(t)&&by.get(t)?.neighbors.includes(id)&&valid(t)){near.add(t);next.push(t)}front=next}
 const selected=[...new Set([...near].map(id=>regionByTile.get(id)))].sort(),completeTiles=earth.regions.filter(r=>selected.includes(r.id)).flatMap(r=>r.tileIds.filter(valid))
 return {sampleReferenceRegions:selected,activeTiles:completeTiles.length+6}
}
const add=(o,k,n)=>o[k]=(o[k]??0n)+BigInt(n),strings=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.toString()]))
test('20-year connected Nile/Sahara: identical caravan network, with and without regional prices',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 for(const arm of ['legacy','adaptive']){
  let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,localCommercePolicy:'caravan',regionalPricePolicy:arm},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
  const totals={},regions={},gates={}
  for(let y=1;y<=20;y++){
   s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
   const a=e.committed.annualFood,l=e.committed.localCommerce??{},access=e.foodAccess
   assert.equal(access.unmet,a.unmet);assert.equal(access.tiles,a.shortageTiles);assert.equal(Object.values(access.reasons).reduce((n,r)=>n+BigInt(r.unmet),0n),BigInt(a.unmet))
   validatePrototypeCarrierHistory(s.world);validateRegionalPriceEvidence(s.world)
   const prices=e.regionalPrices;if(arm==='adaptive'){assert.ok(prices);assert.equal(prices.foodSold,prices.foodBought);assert.equal(BigInt(prices.goodsSpentOnFood),BigInt(prices.goodsFromSales)+BigInt(prices.carrierGoods));assert.equal(prices.foodBought,e.committed.tradeFood);for(const k of ['goodsFromSales','goodsSpentOnFood','goodsProduced','mineralGoodsProduced','craftGoodsProduced'])add(totals,k,prices[k])}
   for(const [k,v] of Object.entries({unmet:a.unmet,demand:a.demand,foodDeaths:a.foodShortageDeaths,trade:e.committed.tradeFood,compactFood:l.compactFood??0,merchantFood:l.merchantFood??0,carrierGoods:l.carrierGoods??0,compactExchanges:l.compactExchanges??0,frontierExchanges:l.frontierExchanges??0,merchantExchanges:l.merchantExchanges??0}))add(totals,k,v)
   for(const r of access.sampleRegions){const row=regions[r.label]??={};add(row,'unmet',r.unmet);add(row,'importsOnShortageTiles',r.actualImports);add(row,'foodDeaths',r.foodShortageDeaths);for(const [k,v] of Object.entries(r.localGateOutcomes??{}))add(gates,r.label+':'+k,v)}
   if([1,5,10,20].includes(y))console.log(JSON.stringify({regionalPriceSample:{arm,year:y,tiles:s.world.tiles.length,population:e.committed.population,prices:e.regionalPrices,trade:e.committed.tradeFood,commerce:l,entities:e.committed.entityCounts}}))
  }
  if(arm==='legacy'){assert.equal(totals.unmet,125136083244n);assert.equal(totals.trade,18474678n)}
  const population=Object.fromEntries(['region:873','region:3086'].map(id=>[id,s.world.tiles.filter(t=>(t.referenceRegionId??t.regionId)===id).reduce((n,t)=>n+s.ledgerCheckpoint.state.population.get(t.id),0)]))
  console.log(JSON.stringify({regionalPriceComplete:{arm,scope:'connected-203',tiles:s.world.tiles.length,years:20,population:e.committed.population,regionPopulation:population,totals:strings(totals),prices:e.regionalPrices,regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)])),gates:strings(gates),entities:e.committed.entityCounts}}))
 }
})
