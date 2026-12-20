import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {loadFixedScenarioGeography} from '../controller/prototype-simulation.mjs'
import {initializeScenarioState,advanceScenarioState} from '../controller/prototype-core.mjs'
import {initializeAnnualCheckpoint,loadAnnualCheckpoint} from '../controller/annual-checkpoint.mjs'
import {cloneScenarioWorld,sealScenarioChronicle} from '../controller/clone-world.mjs'
import {validatePrototypePoliticalState} from '../controller/prototype-effects.mjs'
import {validatePrototypeRegions} from '../controller/prototype-international.mjs'
import {validateAnnualPopulationGroups} from '../controller/annual-population-groups.mjs'
import {validateLocalHouseholdEconomy} from '../controller/prototype-household-economy.mjs'
import {validateRegionalPriceEvidence} from '../controller/prototype-regional-prices.mjs'
import {validatePrototypeCarrierHistory} from '../controller/prototype-local-commerce.mjs'
import {validatePrototypeFinance} from '../controller/prototype-finance.mjs'
import {validatePrototypeEnterprises} from '../controller/prototype-enterprises.mjs'
import {validatePrototypeCivilizationHistory} from '../controller/prototype-civilization-history.mjs'
import {selectPopulationRegions,observePopulationRegions} from '../controller/population-region-observation.mjs'
const geo=await loadFixedScenarioGeography()
const settings={international:true,domesticTrade:true,communityTrade:true,localCommercePolicy:'caravan',regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',corridorTradePolicy:'relay',settlementGoodsScale:100,householdEconomyPolicy:'circulation',commodityMoney:true,communityEnterprise:true,commodityBanking:true,genesis:true,allHabitable:true,warEffects:true,settlementDevelopment:true,populationMobility:true,scienceDevelopment:true,productiveInvestment:true,civilizationDevelopment:true}
let s=initializeScenarioState(geo,settings)
const ids=s.world.tiles.map(t=>t.id).sort(),years=100
assert.equal(ids.length,28566)
assert.equal(s.scenario.settings.initialAgeProfile,'distributed');assert.equal(s.scenario.settings.foodStoragePolicy,'bounded');assert.equal(s.scenario.settings.farmAreaPolicy,'labor-limited');assert.equal(s.scenario.settings.vitalRatesPolicy,'age-specific');assert.equal(s.scenario.settings.waterSupplyPolicy,'river-proxy');assert.equal(s.scenario.settings.foodCommercePolicy,'network');assert.equal(s.scenario.settings.localCommercePolicy,'caravan')
console.log(JSON.stringify({demographyFoodPolicies:{initialAgeProfile:s.scenario.settings.initialAgeProfile,foodStoragePolicy:s.scenario.settings.foodStoragePolicy,foodStorageYears:s.scenario.settings.foodStorageYears,foodSpoilageRate:s.scenario.settings.foodSpoilageRate,farmAreaPolicy:s.scenario.settings.farmAreaPolicy,farmAreaPerWorkingAgeKm2:s.scenario.settings.farmAreaPerWorkingAgeKm2,vitalRatesPolicy:s.scenario.settings.vitalRatesPolicy,waterSupplyPolicy:s.scenario.settings.waterSupplyPolicy,riverRunoffShare:s.scenario.settings.riverRunoffShare,riverWithdrawableShare:s.scenario.settings.riverWithdrawableShare,riverPrimitiveAccess:s.scenario.settings.riverPrimitiveAccess,foodCommercePolicy:s.scenario.settings.foodCommercePolicy,commerceForecastShare:s.scenario.settings.commerceForecastShare,commercePerWorkingAgeKcal:s.scenario.settings.commercePerWorkingAgeKcal,commerceMaxKcalPerGoods:s.scenario.settings.commerceMaxKcalPerGoods,commerceDistanceKmScale:s.scenario.settings.commerceDistanceKmScale,localCommercePolicy:s.scenario.settings.localCommercePolicy,localCommerceTrust:s.scenario.settings.localCommerceTrust,frontierCommerceTrust:s.scenario.settings.frontierCommerceTrust,merchantMaxHops:s.scenario.settings.merchantMaxHops}}))
const dir=await mkdtemp(join(tmpdir(),'civitas-long-'))
const start=performance.now(),ms=n=>Math.round(n)
function counts(w){return {merchantCarriers:(w.entities.merchantCarriers??[]).length,merchantRoutes:(w.entities.merchantRoutes??[]).length,markets:(w.entities.markets??[]).length,industries:(w.entities.industries??[]).length,currencies:(w.entities.currencies??[]).length,firms:(w.entities.firms??[]).filter(f=>f.capitalReserveId).length,banks:(w.entities.banks??[]).filter(b=>b.kind==='commodity-savings-bank').length,states:(w.entities.nations??[]).filter(n=>n.status==='active').length,settlements:(w.entities.settlements??[]).length,liberationRecords:(w.entities.liberationRecords??[]).length,civilizations:(w.entities.civilizations??[]).length,authorityMoves:(w.entities.authorities??[]).reduce((n,a)=>n+(a.seatHistory??[]).length,0),events:w.annualChronicle.length}}
const pSettings=s=>s.scenario.settings
function validate(s,y){
 assert.equal(s.world.year,y);assert.equal(s.ledgerCheckpoint.journal.length,y)
 assert.equal(s.world.prototypeFoodCommerce.mode,'network');assert.equal(s.world.prototypeFoodCommerce.forecastShare,pSettings(s).commerceForecastShare);assert.equal(s.world.prototypeFoodCommerce.perWorkingAgeKcal,pSettings(s).commercePerWorkingAgeKcal)
 assert.deepEqual(s.world.tiles.map(t=>t.id).sort(),ids)
 assert.equal(s.world.prototypeLocalCommerce.mode,'caravan');validatePrototypeCarrierHistory(s.world);validateRegionalPriceEvidence(s.world,s.ledgerCheckpoint.state);validateLocalHouseholdEconomy(s.world,s.ledgerCheckpoint.state)
 validatePrototypePoliticalState(s.world);validatePrototypeRegions(s.world)
 validateAnnualPopulationGroups(s.world,s.ledgerCheckpoint.state)
 const {population,food}=s.ledgerCheckpoint.state,p=s.scenario.settings
 let imports=0n,exports=0n
 for(const t of s.world.tiles){const e=t.annualFoodEvidence;assert.equal(e.year,y);assert.ok(Object.values(e).every(v=>Number.isSafeInteger(v)&&v>=0));assert.equal(e.demand,e.consumed+e.unmet);imports+=BigInt(e.imports);exports+=BigInt(e.exports);assert.ok(t.annualVitalEvidence&&Number.isSafeInteger(t.annualVitalEvidence.naturalDeaths)&&Number.isSafeInteger(t.annualVitalEvidence.shortageDeaths));assert.ok(food.get(t.id)<=Math.floor(population.get(t.id)*p.dailyEnergy*360*p.foodStorageYears));assert.ok(Number.isFinite(t.environment.cultivatedKm2)&&t.environment.cultivatedKm2>=0&&t.environment.cultivatedKm2<=t.historicalLandKm2*p.cultivatedFraction)}
 assert.equal(imports,exports)
 validatePrototypeFinance(s.world,s.ledgerCheckpoint.state);validatePrototypeEnterprises(s.world,s.ledgerCheckpoint.state)
 validatePrototypeCivilizationHistory(s.world)
}
const samples=selectPopulationRegions(s.world),observe=x=>console.log(JSON.stringify({populationSample:{scope:'full-world',...observePopulationRegions(x,samples)}}))
let priorFee=0n,priorMerchantFood=0n
try{
 observe(s)
 for(let y=1;y<=years;y++){
  let profile,emergence
  s=advanceScenarioState(s,geo,1,{shareImmutableHistory:true,onProfile:p=>{profile=p},onEmergence:d=>{emergence=d}})
  assert.equal(emergence.year,y)
  const informal=emergence.committed.informalCommerce;assert.ok(informal)
  const corridor=emergence.committed.corridorCommerce;assert.ok(corridor)
  const prices=emergence.regionalPrices;assert.ok(prices);assert.equal(prices.foodBought,emergence.committed.tradeFood);assert.equal(prices.foodBought,prices.foodSold);assert.equal(prices.informalFoodBought,prices.informalFoodSold);assert.equal(prices.informalFoodBought,informal.food);assert.equal(prices.informalGoodsSpent,informal.goods);assert.equal(prices.informalGoodsSpent,prices.informalGoodsReceived);assert.equal(prices.corridorFoodBought,prices.corridorFoodSold);assert.equal(prices.corridorFoodBought,corridor.food);assert.equal(prices.corridorRoadInvestmentGoods,corridor.roadInvestmentGoods);assert.equal(prices.corridorRoadFundsAdded,corridor.roadGoods);assert.equal(BigInt(prices.goodsSpentOnFood),BigInt(prices.goodsFromSales)+BigInt(prices.carrierGoods)+BigInt(prices.corridorFreightGoods)+BigInt(prices.corridorMarginGoods))
  const routeFees=(s.world.entities.merchantRoutes??[]).reduce((n,r)=>n+BigInt(r.totalFeeGoods),0n),routeFood=(s.world.entities.merchantRoutes??[]).reduce((n,r)=>n+BigInt(r.totalFood),0n)
  assert.equal(routeFees-priorFee,BigInt(emergence.committed.localCommerce.carrierGoods));assert.equal(routeFood-priorMerchantFood,BigInt(emergence.committed.localCommerce.merchantFood));priorFee=routeFees;priorMerchantFood=routeFood
  assert.equal(emergence.schema,'civitas-emergence-v2')
  const access=emergence.foodAccess;assert.ok(access);assert.equal(access.unmet,emergence.committed.annualFood.unmet);assert.equal(access.tiles,emergence.committed.annualFood.shortageTiles);assert.equal(Object.values(access.reasons).reduce((n,r)=>n+BigInt(r.unmet),0n),BigInt(access.unmet));assert.ok(BigInt(access.actualImports)<=BigInt(emergence.committed.tradeFood))
  // Verify the actual committed exchange total, not a forecast or reserve gap.
  const traded=s.world.tiles.reduce((n,t)=>n+BigInt(t.annualFoodEvidence.imports),0n);assert.equal(traded,BigInt(emergence.committed.tradeFood))
  const e=emergence.committed.annualFood,c=emergence.barter.commerce;assert.ok(e&&c);assert.equal(BigInt(e.demand),BigInt(e.consumed)+BigInt(e.unmet));assert.ok(BigInt(c.handlingUsed)<=BigInt(c.handlingBudget));assert.ok(BigInt(c.forecastDeficitAfter)<=BigInt(c.forecastDeficitBefore))
  assert.equal(Object.values(emergence.barter.direct).reduce((n,r)=>n+(r.outcomes.exchanged??0),0)+(emergence.barter.transit.outcomes.exchanged??0),emergence.committed.tradeExchanges)
  console.log(JSON.stringify({emergenceDiagnostics:emergence}))
  assert.equal(s.world.year,y)
  console.log(JSON.stringify({longWorldYear:y,...counts(s.world),planMs:ms(profile.planMs),commitMs:ms(profile.commitMs),cloneMs:ms(profile.commitStages.worldClone),socialMs:ms(profile.commitStages.socialUpdate),rssMiB:ms(process.memoryUsage().rss/1048576),heapMiB:ms(process.memoryUsage().heapUsed/1048576)}))
  if(y===1||y%5===0||y===26||y===56)observe(s)
  if(y%10===0)validate(s,y)
  if(y===10){
   // Same runner, same world, alternating order. Only three samples each.
   const samples={native:[],dedicated:[],immutableHistory:[]}
   for(let i=0;i<3;i++)for(const k of i%2?['immutableHistory','dedicated','native']:['native','dedicated','immutableHistory']){
    global.gc?.();const at=performance.now();let copy=k==='native'?structuredClone(s.world):cloneScenarioWorld(s.world,{shareImmutableHistory:k==='immutableHistory'});samples[k].push(ms(performance.now()-at));assert.equal(copy.year,y);copy=null
   }
   console.log(JSON.stringify({sameWorldCloneComparison:true,year:y,...samples}))
  }
  if(y===50||y===100){
   const path=join(dir,'year-'+y+'.json'),before=counts(s.world),at=performance.now()
   await initializeAnnualCheckpoint(path,s);s=null;global.gc?.()
   s=await loadAnnualCheckpoint(path);validate(s,y);sealScenarioChronicle(s.world);assert.deepEqual(counts(s.world),before)
   console.log(JSON.stringify({longWorldRestart:y,elapsedMs:ms(performance.now()-at),...before}))
   await rm(path,{force:true})
  }
 }
 console.log(JSON.stringify({longWorldComplete:true,years,activeTiles:ids.length,elapsedMs:ms(performance.now()-start),...counts(s.world)}))
}finally{await rm(dir,{recursive:true,force:true})}

