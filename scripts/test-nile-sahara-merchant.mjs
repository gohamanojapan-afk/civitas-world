// Exact geography selector and legacy settings from commodity-market-scenario.test.mjs (257).
import assert from 'node:assert/strict'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../controller/prototype-core.mjs'
import {validateAnnualState} from '../controller/annual-state-validation.mjs'
const settings={international:true,domesticTrade:true,communityTrade:true,commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,globalSpread:true,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',corridorTradePolicy:'relay',settlementGoodsScale:100}
function neighborhood(geo){
 const {earth,runtime}=geo,starts=['region:873','region:3086'],by=new Map(earth.tiles.map(t=>[t.id,t])),regionByTile=new Map(earth.regions.flatMap(r=>r.tileIds.map(id=>[id,r.id])))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const near=new Set(earth.regions.filter(r=>starts.includes(r.id)).flatMap(r=>r.tileIds.filter(valid)));let front=[...near]
 for(let i=0;i<3;i++){const next=[];for(const id of front)for(const t of by.get(id).neighbors)if(!near.has(t)&&by.get(t)?.neighbors.includes(id)&&valid(t)){near.add(t);next.push(t)}front=next}
 const selected=[...new Set([...near].map(id=>regionByTile.get(id)))].sort(),complete=earth.regions.filter(r=>selected.includes(r.id)).flatMap(r=>r.tileIds.filter(valid))
 return {sampleReferenceRegions:selected,activeTiles:complete.length+6}
}

const geo=await loadFixedScenarioGeography(),scope=neighborhood(geo)
assert.equal(scope.activeTiles,203)
const base={...settings,activeTiles:scope.activeTiles,householdEconomyPolicy:'circulation',commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',merchantVenturePolicy:'food-backed',warehouseProcurementPolicy:'warehouses',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',merchantFacilityPolicy:'merchant',toolPreorderPolicy:'prepaid',quarterlyWorkPolicy:'quarterly',jobLotPolicy:'market'}
const merchant={workerMarketPolicy:'competitive',temporaryCargoPolicy:'crews',entrepreneurPolicy:'worker-owned',entrepreneurEquipmentPolicy:'transport',entrepreneurStoragePolicy:'lease',harvestCapacityPolicy:'residual'}
const arms=[['historical',{}],['lease',merchant],['owned',{...merchant,merchantInventoryPolicy:'owned'}]]
const years=Number(process.argv[2]??20)
assert.ok(Number.isInteger(years)&&years>0&&years<=20)
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
function region(state,tiles){
 const l=state.ledgerCheckpoint.state
 return {population:sum(tiles,t=>l.population.get(t.id)),harvest:sum(tiles,t=>t.annualFoodEvidence.harvest),unmet:sum(tiles,t=>t.annualFoodEvidence.unmet),imports:sum(tiles,t=>t.annualFoodEvidence.imports),residentStock:sum(tiles,t=>l.food.get(t.id)),goods:sum(tiles,t=>l.industrialInventory.get('goods:'+t.id)),ownedStock:sum(tiles,t=>l.food.get('merchant-food:'+t.id)??0),entrepreneurs:tiles.filter(t=>t.entrepreneurEvidence?.foundingYear!=null).length,warehouses:sum(tiles,t=>t.entrepreneurStorageUnits??0),purchased:sum(tiles,t=>t.merchantHarvestEvidence?.quantity??0),sold:sum(tiles,t=>t.merchantOpeningEvidence?.quantity??0),merchantProfit:sum(tiles,t=>t.merchantInventoryAccounting?.inventoryProfit??0)}
}
let ids
for(const [arm,options] of arms.filter(([name])=>!process.argv[3]||name===process.argv[3])){
 let s=initializeScenarioState(geo,{...base,...options},{sampleReferenceRegions:scope.sampleReferenceRegions})
 assert.equal(s.world.tiles.length,203)
 const actual=s.world.tiles.map(t=>t.id).sort()
 if(ids)assert.deepEqual(actual,ids);else ids=actual
 const totals={},formation={cargoOffers:0,cargoContracts:0,merchantCargoContracts:0,savingsDeposited:0,maxSavings:0}
 for(let y=1;y<=years;y++){
  let e,remote
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onEmergence:x=>e=x,...(arm==='owned'?{onMerchantRemotePreview:x=>remote=x}:{})})
  assert.equal(e.purchasingPower.reconciled,true)
  const regions={all:region(s,s.world.tiles),Nile:region(s,s.world.tiles.filter(t=>t.referenceRegionId==='region:873')),Sahara:region(s,s.world.tiles.filter(t=>t.referenceRegionId==='region:3086'))}
  for(const [id,r] of Object.entries(regions)){const a=totals[id]??={unmet:0,imports:0,purchased:0,sold:0,merchantProfit:0};for(const k of Object.keys(a))a[k]+=r[k]}
  const f={cargoOffers:s.world.temporaryCargoOffers?.length??0,cargoContracts:s.world.temporaryCargoContracts?.length??0,merchantCargoContracts:s.world.temporaryCargoContracts?.filter(c=>c.entrepreneur).length??0,savingsDeposited:sum(s.world.tiles,t=>t.workerSavingsEvidence?.deposited??0),maxSavings:Math.max(...s.world.tiles.map(t=>t.workerSavingsEvidence?.closing??0))}
  for(const k of Object.keys(formation))if(k==='maxSavings')formation[k]=Math.max(formation[k],f[k]);else formation[k]+=f[k]
  console.log(JSON.stringify({arm,year:y,regions,remote:remote??null,formation:f}))
 }
 validateAnnualState(s)
 console.log(JSON.stringify({complete:arm,tiles:s.world.tiles.length,years,totals,formation}))
}
