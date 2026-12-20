import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../../controller/prototype-core.mjs'
import {validateLocalHouseholdEconomy} from '../../controller/prototype-household-economy.mjs'
import {validateRegionalPriceEvidence} from '../../controller/prototype-regional-prices.mjs'
const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',corridorTradePolicy:'relay',settlementGoodsScale:100}
function neighborhood(geo){
 const {earth,runtime}=geo,starts=['region:873','region:3086'],by=new Map(earth.tiles.map(t=>[t.id,t])),regionByTile=new Map(earth.regions.flatMap(r=>r.tileIds.map(id=>[id,r.id])))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const near=new Set(earth.regions.filter(r=>starts.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)));let front=[...near]
 for(let i=0;i<3;i++){const next=[];for(const id of front)for(const t of by.get(id).neighbors)if(!near.has(t)&&by.get(t)?.neighbors.includes(id)&&valid(t)){near.add(t);next.push(t)}front=next}
 const selected=[...new Set([...near].map(id=>regionByTile.get(id)))].sort(),complete=earth.regions.filter(r=>selected.includes(r.id)).flatMap(r=>r.tileIds.filter(valid))
 return {sampleReferenceRegions:selected,activeTiles:complete.length+6}
}
const add=(o,k,v)=>o[k]=(o[k]??0n)+BigInt(v),strings=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.toString()]))
test('20-year connected Nile/Sahara household economy with conserved labor and goods',async()=>{
 const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
 for(const arm of ['control','household']){
  let s=initializeScenarioState(geo,{...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:arm==='household'?'circulation':'legacy'},{sampleReferenceRegions:scope.sampleReferenceRegions}),e
  const totals={},regions={}
  for(let y=1;y<=20;y++){
   s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>{e=x}})
   validateRegionalPriceEvidence(s.world,s.ledgerCheckpoint.state);validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state)
   for(const [k,v] of Object.entries({foodDemand:e.committed.annualFood.demand,foodHarvest:e.committed.annualFood.harvest,foodUnmet:e.committed.annualFood.unmet,foodDeaths:e.committed.annualFood.foodShortageDeaths,tradeFood:e.committed.tradeFood,corridorOrders:e.committed.corridorCommerce.exchanges,goodsProduced:e.regionalPrices.goodsProduced}))add(totals,k,v)
   if(arm==='household'){
    const l=e.localEconomy
    assert.equal(BigInt(l.workforce),['transport','farm','extraction','industry','retail','services','remaining'].reduce((n,k)=>n+BigInt(l[k]),0n))
    assert.equal(BigInt(l.householdIncome),BigInt(l.farmPay)+BigInt(l.retailPay)+BigInt(l.servicePay));assert.equal(l.householdNetSpending,l.goodsUse)
    assert.equal(l.externalGoodsPaid,l.externalGoodsReceived);assert.equal(l.goodsProduced,e.regionalPrices.goodsProduced)
    for(const [k,v] of Object.entries(l))if(k!=='goodsScale'&&k!=='goodsProduced')add(totals,k,v)
    for(const t of s.world.tiles){const label=t.referenceRegionId==='region:873'?'Nile':t.referenceRegionId==='region:3086'?'Sahara':null;if(!label)continue;const r=regions[label]??={},x=t.localEconomyEvidence;for(const k of ['farm','retail','services','retailWorkDays','serviceDays','foodMarketed','retailPay','servicePay','externalGoodsReceived','externalGoodsPaid','goodsUse'])add(r,k,x[k])}
   }
   if([1,5,10,20].includes(y))console.log(JSON.stringify({householdSample:{arm,year:y,population:e.committed.population,food:e.committed.annualFood,local:e.localEconomy}}))
  }
  if(arm==='household'){assert.ok(totals.foodMarketed>0n);assert.ok(totals.householdIncome>0n)}
  console.log(JSON.stringify({householdComplete:{arm,tiles:s.world.tiles.length,years:20,population:e.committed.population,totals:strings(totals),regions:Object.fromEntries(Object.entries(regions).map(([k,v])=>[k,strings(v)]))}}))
 }
})
