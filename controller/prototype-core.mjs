import {validateMerchantInventoryAccounting} from './prototype-merchant-inventory-accounting.mjs'
import {validateAnnualMerchantHarvest} from './prototype-merchant-annual-harvest.mjs'
import {appendAnnualMerchantOpening,validateAnnualMerchantOpening} from './prototype-merchant-annual-opening.mjs'
import {entrepreneurStorageSettings,validateEntrepreneurStorage} from './prototype-entrepreneur-storage.mjs'
import {entrepreneurEquipmentSettings,validateEntrepreneurEquipment} from './prototype-entrepreneur-equipment.mjs'
import {entrepreneurSettings,entrepreneurEntries,validateEntrepreneur} from './prototype-entrepreneur.mjs'
import {temporaryCargoSettings} from './prototype-temporary-cargo.mjs'
import {workerMarketSettings,workerSavingsEntries,validateWorkerMarket} from './prototype-worker-market.mjs'
import {initializeJobLots,jobLotInventoryEntries,validateJobLots} from './prototype-job-lots.mjs'
import {initializeQuarterlyWork,planQuarterlyWork,appendQuarterlyWork,validateQuarterlyWork} from './prototype-quarterly-work.mjs'
import {initializeToolPreorders,toolPreorderInventoryEntries,validateToolPreorders} from './prototype-tool-preorders.mjs'
import {initializeMerchantFacilities,merchantFacilityInventoryEntries,validateMerchantFacilities} from './prototype-merchant-facilities.mjs'
import {initializeFacilityEconomy,validateFacilityEconomy} from './prototype-facility-economy.mjs'
import {toolSettings,toolInventoryEntries,toolId,cropToolFactor,farmToolNeed,mineToolNeed,mineToolLimit,validateToolEconomy} from './prototype-tool-economy.mjs'
import {conservativeCropAreaCap,harvestPreserved,summarizeProductiveLabor,validateProductiveLaborPolicy} from './prototype-productive-labor.mjs'
import {planHarvestMarket,harvestTradeReserve} from './prototype-harvest-market.mjs'
import {foodMarketSettings,validateClassifiedFoodMarket} from './prototype-classified-food-market.mjs'
import {initializeFoodClimate,validateFoodClimate,climateOpening,fishingWorkers,fishingProduction} from './prototype-food-climate.mjs'
import {initializeFoodClassification,validateFoodClassification} from './prototype-food-classification.mjs'
import {warehouseSettings,warehouseEntries} from './prototype-warehouse-procurement.mjs'
import {merchantVentureSettings,ventureInventoryEntries,reserveVentureWorkers} from './prototype-merchant-ventures.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
import {createGeographyRuntime} from '../world/geography-runtime.mjs'
import {createGeographyModelInputs} from '../world/geography-model-inputs.mjs'
import {initializeMerchantCheckpoint,validateMerchantAccounts} from './prototype-merchant-checkpoint.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {annualFoodPopulationProjection} from '../engine/src/models/food-population-connection.mjs'
import {expectedBirths,allocatePopulation,stochasticPopulationRound} from '../engine/src/models/sm03.mjs'
import {configuredIndustrialOutput,configuredRoadTime,configuredLending} from '../engine/src/models/configured-economy.mjs'
import {createAnnualSocialProfile} from './annual-social.mjs'
import {commitAnnualTileAgriculture} from './annual-tile-agriculture.mjs'
import {competingHazardProbabilities} from '../engine/src/models/sm01.mjs'
import {initializePrototypeLineages,initializePrototypeRegions,planPrototypeBarter} from './prototype-international.mjs'
import {selectGenesisTiles,initializeGenesisCities} from './prototype-genesis.mjs'
import {initializeGeographicEconomy,planGeographicWater,validateGeographicEconomy} from './prototype-geographic-economy.mjs'
import {planPrototypeMigration} from './prototype-migration.mjs'
import {prototypeTechnologyEffect} from './prototype-science.mjs'
import {initialScenarioCohorts,effectiveFarmArea,openingStorageLoss,annualFoodDiscard,scenarioFertilityRates,scenarioMortalityBand,scenarioNaturalHazard} from './prototype-demography-food-policy.mjs'
import {planPublicRiverIrrigation} from './prototype-river-irrigation.mjs'
import {localLaborBudget,takeLocalLabor,farmLaborRequirement,householdFarmArea,localIncomeId,localIncomeSectors} from './prototype-household-economy.mjs'
import {treasuryId} from './prototype-public-finance.mjs'
import {initializeCommodityMarket,productInventoryEntries} from './prototype-commodity-market.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {transportGrowthSettings} from './prototype-transport-growth.mjs'
import {terrainDifficulty,roadFundId} from './prototype-corridor-commerce.mjs'
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
// Explicit provisional demonstration policy, not historical measurements.
// Reference climate and area are inputs to this scenario only.
const DEFAULT=Object.freeze({seed:42,initialPopulation:100,initialAgeProfile:'distributed',foodClassificationPolicy:'legacy',foodMarketPolicy:'legacy',harvestCapacityPolicy:'quota',productiveLaborPolicy:'legacy',toolEconomyPolicy:'legacy',facilityEconomyPolicy:'legacy',merchantFacilityPolicy:'legacy',toolPreorderPolicy:'legacy',quarterlyWorkPolicy:'legacy',workerMarketPolicy:'legacy',temporaryCargoPolicy:'legacy',entrepreneurPolicy:'legacy',entrepreneurEquipmentPolicy:'legacy',entrepreneurStoragePolicy:'legacy',merchantInventoryPolicy:'legacy',jobLotPolicy:'legacy',foodCommercePolicy:'network',localCommercePolicy:'legacy',regionalPricePolicy:'legacy',informalTradePolicy:'legacy',corridorTradePolicy:'legacy',transportGrowthPolicy:'legacy',corridorMaxHops:4,corridorFreightRate:.1,corridorRoadShare:.2,settlementGoodsScale:1,householdEconomyPolicy:'legacy',commodityMarketPolicy:'legacy',publicFinancePolicy:'legacy',merchantVenturePolicy:'legacy',warehouseProcurementPolicy:'legacy',householdRetailRate:.1,householdRetailKcalPerWorker:10000000,householdServiceDaysPerResident:2,householdServiceGoodsPerDay:.01,householdGoodsUsePerResident:.005,informalProtectedShare:.25,informalHandlingShare:.5,informalTransportRate:.1,informalPriceFeedback:.3,informalFrontierTrust:.25,regionalPriceSpeed:.5,regionalPriceInventoryWeight:.2,regionalPriceTransactionWeight:.15,regionalMinPrice:.125,regionalMaxPrice:8,regionalServiceCostFactor:1,regionalMaxServiceGoods:8,localCommerceTrust:.25,frontierCommerceTrust:.5,merchantMaxHops:3,commerceForecastShare:.85,commercePerWorkingAgeKcal:120000,commerceMaxKcalPerGoods:1000000,commerceDistanceKmScale:100,vitalRatesPolicy:'age-specific',waterSupplyPolicy:'river-proxy',riverRunoffShare:.05,riverWithdrawableShare:.1,riverPrimitiveAccess:.65,foodStoragePolicy:'bounded',foodStorageYears:2,foodSpoilageRate:.1,farmAreaPolicy:'labor-limited',farmAreaPerWorkingAgeKm2:.005,cultivatedFraction:.002,forestFraction:.1,fertility:.5,potentialYieldPerKm2:2e9,dailyEnergy:2200,birthRate:.04,baseMortality:.006,shortageMortality:.08,forestCapacity:100,initialOre:100,annualExtraction:2,peaceVerified:true,currencyEligible:false,commodityMoney:false,communityEnterprise:false,commodityBanking:false,stateFormationReview:true,majorEvents:true,activeTiles:2,international:false,domesticTrade:false,communityTrade:false,genesis:false,globalSpread:false,warEffects:false,allHabitable:false,geographicEconomy:false,settlementDevelopment:false,populationMobility:false,scienceDevelopment:false,productiveInvestment:false,civilizationDevelopment:false})
function config(input={}){
 if(Object.keys(input).some(k=>!Object.hasOwn(DEFAULT,k)))throw new RangeError('unknown scenario setting')
 const p={...DEFAULT,...input}
 if(p.publicFinancePolicy==='governors'&&!Object.hasOwn(input,'commercePerWorkingAgeKcal'))p.commercePerWorkingAgeKcal=3400000
 for(const k of ['seed','initialPopulation','initialOre','annualExtraction','activeTiles'])count(p[k],k)
 if(p.activeTiles<2||p.activeTiles>29136||p.initialPopulation<2||p.seed>4294967295)throw new RangeError('scenario initial state')
 if(!['legacy','classified','seasonal'].includes(p.foodMarketPolicy)||p.foodMarketPolicy!=='legacy'&&(p.foodClassificationPolicy!=='climate'||p.regionalPricePolicy!=='adaptive'))throw RangeError('classified food market policy')
 if(!['legacy','conservative'].includes(p.productiveLaborPolicy)||p.productiveLaborPolicy==='conservative'&&p.foodMarketPolicy!=='seasonal')throw RangeError('productive labor requires seasonal market')
 if(!['legacy','durable'].includes(p.toolEconomyPolicy)||p.toolEconomyPolicy==='durable'&&(p.productiveLaborPolicy!=='conservative'||p.householdEconomyPolicy!=='circulation'))throw RangeError('durable tool economy requires conservative shared labor and seasonal market')
 if(!['legacy','expandable'].includes(p.facilityEconomyPolicy)||p.facilityEconomyPolicy==='expandable'&&(p.toolEconomyPolicy!=='durable'||!p.productiveInvestment))throw RangeError('expandable facilities require durable tools and productive investment')
 if(!['legacy','merchant'].includes(p.merchantFacilityPolicy)||p.merchantFacilityPolicy==='merchant'&&(p.facilityEconomyPolicy!=='expandable'||p.publicFinancePolicy!=='governors'||p.commodityMarketPolicy!=='contracts'))throw RangeError('merchant facilities require expandable facilities and merchant accounts')
 if(!['legacy','prepaid'].includes(p.toolPreorderPolicy)||p.toolPreorderPolicy==='prepaid'&&p.merchantFacilityPolicy!=='merchant')throw RangeError('tool preorders require merchant facilities')
 if(!['legacy','market'].includes(p.jobLotPolicy)||p.jobLotPolicy==='market'&&(p.quarterlyWorkPolicy!=='quarterly'||p.publicFinancePolicy!=='governors'||p.commodityMarketPolicy!=='contracts'||!p.productiveInvestment))throw RangeError('job lot market dependencies')
 if(!['legacy','quarterly'].includes(p.quarterlyWorkPolicy)||p.quarterlyWorkPolicy==='quarterly'&&(p.householdEconomyPolicy!=='circulation'||p.foodMarketPolicy!=='seasonal'||p.informalTradePolicy!=='adjacent'))throw RangeError('quarterly work requires seasonal household and adjacent markets')
 if(!['legacy','open-flat','competitive'].includes(p.workerMarketPolicy)||p.workerMarketPolicy!=='legacy'&&p.quarterlyWorkPolicy!=='quarterly')throw RangeError('competitive worker market requires quarterly work')
 if(!['legacy','crews'].includes(p.temporaryCargoPolicy)||p.temporaryCargoPolicy==='crews'&&p.workerMarketPolicy==='legacy')throw RangeError('temporary cargo requires competitive quarterly labor')
 if(!['legacy','worker-owned'].includes(p.entrepreneurPolicy)||p.entrepreneurPolicy==='worker-owned'&&p.temporaryCargoPolicy!=='crews')throw RangeError('entrepreneur requires temporary cargo market')
 if(!['legacy','transport'].includes(p.entrepreneurEquipmentPolicy)||p.entrepreneurEquipmentPolicy==='transport'&&(p.entrepreneurPolicy!=='worker-owned'||!p.productiveInvestment))throw RangeError('merchant equipment requires entrepreneurial investment')
 if(!['quota','residual'].includes(p.harvestCapacityPolicy)||p.harvestCapacityPolicy==='residual'&&p.foodMarketPolicy!=='seasonal')throw RangeError('harvest capacity policy')
 if(!['legacy','owned'].includes(p.merchantInventoryPolicy)||p.merchantInventoryPolicy==='owned'&&p.entrepreneurStoragePolicy!=='lease')throw RangeError('merchant inventory policy')
 if(!['legacy','lease'].includes(p.entrepreneurStoragePolicy)||p.entrepreneurStoragePolicy==='lease'&&(p.entrepreneurEquipmentPolicy!=='transport'||p.foodClassificationPolicy!=='climate'))throw RangeError('entrepreneur storage policy')
 if(p.foodMarketPolicy==='seasonal'&&p.informalTradePolicy!=='adjacent')throw RangeError('harvest market requires adjacent informal trade')
 if(!['legacy','graded','climate'].includes(p.foodClassificationPolicy)||p.foodClassificationPolicy==='climate'&&(p.householdEconomyPolicy!=='circulation'||p.foodStoragePolicy!=='bounded'))throw new RangeError('food classification policy')
 if(!['legacy','need-aware','network'].includes(p.foodCommercePolicy))throw new RangeError('food commerce policy')
 if(!['legacy','local','caravan'].includes(p.localCommercePolicy)||p.localCommercePolicy!=='legacy'&&(!p.international||!p.communityTrade||p.foodCommercePolicy!=='network'))throw new RangeError('local commerce policy')
 if(!['legacy','adaptive'].includes(p.regionalPricePolicy)||p.regionalPricePolicy==='adaptive'&&(!p.international||p.foodCommercePolicy!=='network'))throw new RangeError('regional price policy')
 if(!['legacy','adjacent'].includes(p.informalTradePolicy)||p.informalTradePolicy==='adjacent'&&(p.regionalPricePolicy!=='adaptive'||!p.communityTrade))throw new RangeError('informal trade policy')
 if(!['legacy','relay'].includes(p.corridorTradePolicy)||p.corridorTradePolicy==='relay'&&(p.informalTradePolicy!=='adjacent'||!p.productiveInvestment))throw new RangeError('corridor trade policy')
 if(!['legacy','endogenous'].includes(p.transportGrowthPolicy)||p.transportGrowthPolicy==='endogenous'&&(p.corridorTradePolicy!=='relay'||p.householdEconomyPolicy!=='circulation'))throw RangeError('transport growth policy')
 if(![1,100].includes(p.settlementGoodsScale)||p.settlementGoodsScale!==1&&p.regionalPricePolicy!=='adaptive')throw new RangeError('finished goods denomination')
 if(!['legacy','circulation'].includes(p.householdEconomyPolicy)||p.householdEconomyPolicy==='circulation'&&(p.settlementGoodsScale!==100||p.regionalPricePolicy!=='adaptive'||p.farmAreaPolicy!=='labor-limited'||!(p.farmAreaPerWorkingAgeKm2>0)||!p.commercePerWorkingAgeKcal))throw new RangeError('household economy policy')
 if(!['legacy','warehouses'].includes(p.warehouseProcurementPolicy)||p.warehouseProcurementPolicy==='warehouses'&&(p.publicFinancePolicy!=='governors'||p.commodityMarketPolicy!=='contracts'))throw new RangeError('warehouse procurement policy')
 if(!['legacy','food-backed'].includes(p.merchantVenturePolicy)||p.merchantVenturePolicy==='food-backed'&&(p.publicFinancePolicy!=='governors'||p.commodityMarketPolicy!=='contracts'))throw new RangeError('merchant venture policy')
 if(!['legacy','governors'].includes(p.publicFinancePolicy)||p.publicFinancePolicy==='governors'&&(!p.domesticTrade||p.householdEconomyPolicy!=='circulation'))throw new RangeError('public finance policy')
 if(!['legacy','contracts'].includes(p.commodityMarketPolicy)||p.commodityMarketPolicy==='contracts'&&(p.householdEconomyPolicy!=='circulation'||p.informalTradePolicy!=='adjacent'))throw new RangeError('commodity market policy')
 if(!(p.householdRetailRate>0)||!(p.householdServiceGoodsPerDay>0)||!Number.isFinite(p.householdRetailRate+p.householdServiceGoodsPerDay)||!count(p.householdRetailKcalPerWorker,'retail capacity'))throw new RangeError('household market settings')
 count(p.householdServiceDaysPerResident,'service demand');nonnegative(p.householdGoodsUsePerResident,'nonfood household demand')
 count(p.corridorMaxHops,'corridor hops');if(p.corridorMaxHops<2||p.corridorMaxHops>4)throw new RangeError('corridor hops');fraction(p.corridorRoadShare,'road investment share');nonnegative(p.corridorFreightRate,'corridor freight rate')
 for(const k of ['informalProtectedShare','informalHandlingShare','informalFrontierTrust'])fraction(p[k],k)
 for(const k of ['informalTransportRate','informalPriceFeedback'])nonnegative(p[k],k)
 for(const k of ['regionalPriceSpeed','regionalPriceInventoryWeight','regionalPriceTransactionWeight','regionalServiceCostFactor'])nonnegative(p[k],k)
 count(p.regionalMaxServiceGoods,'maximum service fee');if(!p.regionalMaxServiceGoods||!Number.isFinite(p.regionalMinPrice)||!Number.isFinite(p.regionalMaxPrice)||p.regionalMinPrice<=0||p.regionalMinPrice>1||p.regionalMaxPrice<1)throw new RangeError('regional quote bounds')
 fraction(p.localCommerceTrust,'local commerce trust');fraction(p.frontierCommerceTrust,'frontier commerce trust');count(p.merchantMaxHops,'merchant hop limit');if(p.merchantMaxHops<2||p.merchantMaxHops>4)throw new RangeError('merchant hop limit')
 fraction(p.commerceForecastShare,'commerce harvest forecast share')
 for(const k of ['commercePerWorkingAgeKcal','commerceMaxKcalPerGoods'])count(p[k],k)
 if(!p.commerceMaxKcalPerGoods||!(nonnegative(p.commerceDistanceKmScale,'commerce distance scale')>0))throw new RangeError('commerce capacity policy')
 if(!['age-specific','legacy'].includes(p.vitalRatesPolicy)||!['river-proxy','rain-only'].includes(p.waterSupplyPolicy))throw new RangeError('scenario vital/water policy')
 for(const k of ['riverRunoffShare','riverWithdrawableShare','riverPrimitiveAccess'])fraction(p[k],k)
 if(!['distributed','founders20'].includes(p.initialAgeProfile)||!['bounded','legacy'].includes(p.foodStoragePolicy)||!['labor-limited','fixed'].includes(p.farmAreaPolicy))throw new RangeError('scenario demographic/food policy')
 for(const k of ['foodStorageYears','farmAreaPerWorkingAgeKm2'])nonnegative(p[k],k)
 fraction(p.foodSpoilageRate,'opening inventory spoilage rate')
 for(const k of ['cultivatedFraction','forestFraction','fertility'])fraction(p[k],k)
 if(p.cultivatedFraction+p.forestFraction>1)throw new RangeError('land allocation')
 for(const k of ['potentialYieldPerKm2','dailyEnergy','birthRate','baseMortality','shortageMortality','forestCapacity'])nonnegative(p[k],k)
 if(!p.dailyEnergy||!p.forestCapacity)throw new RangeError('positive energy and forest capacity')
 if(typeof p.peaceVerified!=='boolean'||typeof p.currencyEligible!=='boolean'||typeof p.commodityMoney!=='boolean'||typeof p.communityEnterprise!=='boolean'||typeof p.commodityBanking!=='boolean'||p.commodityBanking&&!p.commodityMoney||p.communityEnterprise&&!p.international||p.commodityMoney&&!p.international||typeof p.stateFormationReview!=='boolean'||typeof p.majorEvents!=='boolean'||typeof p.international!=='boolean'||typeof p.communityTrade!=='boolean'||p.communityTrade&&!p.international||typeof p.domesticTrade!=='boolean'||p.domesticTrade&&!p.international||typeof p.genesis!=='boolean'||typeof p.globalSpread!=='boolean'||typeof p.warEffects!=='boolean'||typeof p.allHabitable!=='boolean'||typeof p.geographicEconomy!=='boolean'||typeof p.settlementDevelopment!=='boolean'||typeof p.populationMobility!=='boolean'||typeof p.scienceDevelopment!=='boolean'||typeof p.productiveInvestment!=='boolean'||typeof p.civilizationDevelopment!=='boolean'||p.civilizationDevelopment&&!p.genesis||p.productiveInvestment&&!p.international||p.warEffects&&!p.international||p.genesis&&(!p.international||!p.allHabitable&&p.activeTiles<6))throw new RangeError('explicit eligibility')
 return p
}
export function createFixedScenarioGeography(earth,climate,surface){
 const runtime=createGeographyRuntime(earth,{datasets:{climate,'surface-fractions':surface}})
 return {earth,runtime,adapter:createGeographyModelInputs(earth,runtime)}
}
export function initializeScenarioState(geography,settings={}, {sampleReferenceRegions=[],initialPopulationByTile=null}={}){
 const p=config(settings),{earth,runtime}=geography
 const by=new Map(earth.tiles.map(t=>[t.id,t]))
 const valid=id=>{const q=runtime.tile(id);return q.surfaceFractions?.landFraction>.5&&Number.isFinite(q.climate?.annualTemperatureC)&&Number.isFinite(q.climate?.annualPrecipitationMm)}
 const region=earth.regions.find(r=>r.tileIds.length>=2&&r.tileIds.slice(0,2).every(valid))
 if(!region)throw new RangeError('no eligible scenario region')
 const origins=p.genesis?selectGenesisTiles(geography,p).origins:[]
 const ids=p.genesis?[...origins]:region.tileIds.slice(0,2),chosen=new Set(ids)
 const target=p.allHabitable?earth.tiles.filter(t=>valid(t.id)).length:p.activeTiles
 const add=id=>{if(ids.length<target&&!chosen.has(id)&&valid(id)){ids.push(id);chosen.add(id)}}
 // Explicit small evaluation scope. It selects permanent reference regions,
 // not sovereign borders. Full-world and existing selection remain unchanged.
 if(!Array.isArray(sampleReferenceRegions)||new Set(sampleReferenceRegions).size!==sampleReferenceRegions.length)throw new RangeError('invalid sample reference regions')
 for(const id of sampleReferenceRegions){const r=earth.regions.find(x=>x.id===id);if(!r)throw new RangeError('unknown sample reference region');for(const t of r.tileIds)if(valid(t)){add(t);if(!chosen.has(t))throw new RangeError('sample region exceeds active tile budget')}}
 // Preserve the legacy local fixture. For a global sample select complete
 // region clusters spread over the fixed world's longitude/latitude extent.
 const regions=p.globalSpread?[...earth.regions].sort((a,b)=>{const x=by.get(a.tileIds[0]),y=by.get(b.tileIds[0]);return x.lon-y.lon||x.lat-y.lat||a.id.localeCompare(b.id)}):earth.regions
 if(p.globalSpread&&!p.allHabitable){
  const eligible=regions.map(r=>r.tileIds.filter(valid)).filter(ids=>ids.length)
  const n=Math.min(eligible.length,Math.max(1,Math.ceil((target-ids.length)/4))),step=eligible.length/n
  const samples=Array.from({length:n},(_,k)=>eligible[Math.floor((k+.5)*step)])
  // Round-robin clusters: never fill the quota in the westernmost samples.
  for(let i=0;i<12&&ids.length<target;i++)for(const sample of samples)if(sample[i]!==undefined)add(sample[i])
 }
 for(const r of regions)for(const id of r.tileIds)add(id)
 if(ids.length!==target)throw new RangeError('insufficient active tiles')
 const tiles=ids.map(id=>{
  const t=structuredClone(by.get(id)),g=runtime.tile(id)
  // Modern land fraction is used solely as a provisional scenario assumption.
  const land=t.areaKm2*g.surfaceFractions.landFraction
  if(p.publicFinancePolicy==='governors')t.transportRiverIds=[...new Set(runtime.reference?.get(id,'hydro-links')?.riverIds??[])].sort()
  if(p.transportGrowthPolicy==='endogenous')t.transportEquipmentUnits=0
  if(p.corridorTradePolicy==='relay')t.corridorTerrainDifficulty=terrainDifficulty(g.climate.annualPrecipitationMm,g.landTerrain?.reliefM)
  t.historicalLandKm2=land;t.environment={fertility:p.fertility,forest:{area:land*p.forestFraction,biomass:p.forestFraction>0?p.forestCapacity/2:0,capacity:p.forestCapacity}}
  t.politicalFrontier=.5;t.technologyAdoption={tool:.1};t.annualSocial=createAnnualSocialProfile();return t
 })
 // Explicit scenario/experiment override. The default uniform start is unchanged.
 if(initialPopulationByTile!==null&&(!(initialPopulationByTile instanceof Map)||initialPopulationByTile.size!==ids.length||ids.some(id=>!initialPopulationByTile.has(id))))throw RangeError('initial population map must cover exactly the active tiles')
 const initialPop=new Map(ids.map(id=>[id,count(initialPopulationByTile===null?p.initialPopulation:initialPopulationByTile.get(id),'tile initial population')]))
 if(p.genesis&&origins.some(id=>initialPop.get(id)<2))throw RangeError('original civilization requires inhabitants')
 const groups=ids.flatMap((id,i)=>['female','male'].map((sex,j)=>{const population=j===0?Math.floor(initialPop.get(id)/2):Math.ceil(initialPop.get(id)/2),cohorts=initialScenarioCohorts(population,p.initialAgeProfile,draw(p.seed,0,id,sex,'initial-cohort'));return {id:'group:'+i+':'+sex,tileId:id,sex,population,cohorts}}))
 const world={year:0,seed:p.seed,tiles,entities:{populationGroups:groups,technologies:[{id:'tool'}],institutions:ids.map(id=>({id:'community:'+id,tileId:id,kind:'prototype-community'}))},annualChronicle:[],mineralDeposits:[{id:'ore',tileId:ids[0],known:p.initialOre}]}
 if(p.publicFinancePolicy==='governors')world.prototypePublicFinance={taxRate:.1,grainTaxRate:.25}
 if(p.householdEconomyPolicy==='circulation')world.prototypeHouseholdEconomy={retailRate:p.householdRetailRate,retailKcalPerWorker:p.householdRetailKcalPerWorker,serviceDaysPerResident:p.householdServiceDaysPerResident,serviceGoodsPerDay:p.householdServiceGoodsPerDay,goodsUsePerResident:p.householdGoodsUsePerResident}
 if(p.settlementGoodsScale!==1)world.prototypeGoodsScale=p.settlementGoodsScale
 if(p.regionalPricePolicy==='adaptive')world.prototypeRegionalPrices={speed:p.regionalPriceSpeed,inventoryWeight:p.regionalPriceInventoryWeight,transactionWeight:p.regionalPriceTransactionWeight,minPrice:p.regionalMinPrice,maxPrice:p.regionalMaxPrice,serviceCostFactor:p.regionalServiceCostFactor,maxServiceGoods:p.regionalMaxServiceGoods}
 if(p.informalTradePolicy==='adjacent')world.prototypeInformalTrade={protectedShare:p.informalProtectedShare,handlingShare:p.informalHandlingShare,transportRate:p.informalTransportRate,priceFeedback:p.informalPriceFeedback,frontierTrust:p.informalFrontierTrust}
 if(p.corridorTradePolicy==='relay')world.prototypeCorridorTrade={maxHops:p.corridorMaxHops,freightRate:p.corridorFreightRate,allocation:'food-first'}
 if(p.transportGrowthPolicy==='endogenous')world.prototypeTransportGrowth={...transportGrowthSettings}
 if(p.localCommercePolicy!=='legacy')world.prototypeLocalCommerce={mode:p.localCommercePolicy,localTrust:p.localCommerceTrust,stateTrust:p.frontierCommerceTrust,maxHops:p.merchantMaxHops}
 if(p.international&&p.foodCommercePolicy!=='legacy')world.prototypeFoodCommerce={mode:p.foodCommercePolicy,forecastShare:p.commerceForecastShare,perWorkingAgeKcal:p.commercePerWorkingAgeKcal,maxKcalPerGoods:p.commerceMaxKcalPerGoods,distanceKmScale:p.commerceDistanceKmScale}
 if(p.domesticTrade)world.prototypeDomesticTrade=true
 if(p.communityTrade)world.prototypeCommunityTrade=true
 if(p.commodityMoney)world.prototypeCommodityMoney=true
 if(p.communityEnterprise)world.prototypeCommunityEnterprise=true
 if(p.commodityBanking)world.prototypeCommodityBanking=true
 if(p.settlementDevelopment)world.prototypeSettlementDevelopment=true
 if(p.populationMobility)world.prototypePopulationMobility=true
 if(p.civilizationDevelopment)world.prototypeCivilizationHistory=true
 if(p.productiveInvestment){world.prototypeInvestment=true;for(const t of world.tiles)t.infrastructureCondition=.5}
 if(p.scienceDevelopment){world.prototypeScience=true;for(const t of world.tiles)t.science={knowledge:0,technologies:{}}}
 if(p.international){if(p.genesis)initializeGenesisCities(world,origins);else initializePrototypeLineages(world);initializePrototypeRegions(world)}
 if(p.geographicEconomy)initializeGeographicEconomy(world,geography,p)
 if(p.commodityMarketPolicy==='contracts')initializeCommodityMarket(world,runtime)
 if(p.merchantVenturePolicy==='food-backed'){world.prototypeMerchantVentures=merchantVentureSettings();world.merchantVentures=[]}
 if(p.warehouseProcurementPolicy==='warehouses'){world.prototypeWarehouseProcurement=warehouseSettings();world.merchantWarehouses=[]}
 if(p.toolEconomyPolicy==='durable'){world.prototypeToolEconomy=toolSettings();world.toolShipments=[]}
 if(p.facilityEconomyPolicy==='expandable')initializeFacilityEconomy(world,p.annualExtraction)
 if(p.merchantFacilityPolicy==='merchant')initializeMerchantFacilities(world)
 if(p.toolPreorderPolicy==='prepaid')initializeToolPreorders(world)
 if(p.quarterlyWorkPolicy==='quarterly')initializeQuarterlyWork(world)
 if(p.workerMarketPolicy!=='legacy'){world.prototypeWorkerMarket={...workerMarketSettings,maxPremiumBps:p.workerMarketPolicy==='open-flat'?0:workerMarketSettings.maxPremiumBps};world.quarterlyWageOffers=[]}
 if(p.temporaryCargoPolicy==='crews'){world.prototypeTemporaryCargo={...temporaryCargoSettings};world.temporaryCargoContracts=[];world.temporaryCargoOffers=[]}
 if(p.entrepreneurPolicy==='worker-owned')world.prototypeEntrepreneur={...entrepreneurSettings}
 if(p.entrepreneurStoragePolicy==='lease'){world.prototypeEntrepreneurStorage={...entrepreneurStorageSettings};for(const t of world.tiles)t.entrepreneurStorageUnits=0}
 if(p.entrepreneurEquipmentPolicy==='transport'){world.prototypeEntrepreneurEquipment={...entrepreneurEquipmentSettings};for(const t of world.tiles)t.entrepreneurEquipmentUnits=0}
 if(p.jobLotPolicy==='market')initializeJobLots(world)
 const ledger=new ConservationLedger({population:new Map(initialPop),food:new Map(ids.map(id=>[id,0])),inTransit:new Map([...(p.international?ids.map(id=>['barter:'+id,0]):[]),...(world.prototypeWarehouseProcurement?warehouseEntries(ids):[])]),reserves:new Map(world.mineralDeposits.map(d=>[d.id,p.initialOre])),industrialInventory:new Map([...(world.prototypeWorkerMarket?workerSavingsEntries(ids):[]),...(world.prototypeEntrepreneur?entrepreneurEntries(ids):[]),...(world.prototypeJobLots?jobLotInventoryEntries(ids):[]),...(world.prototypeToolPreorders?toolPreorderInventoryEntries(ids):[]),...(world.prototypeMerchantFacilities?merchantFacilityInventoryEntries(ids):[]),...(world.prototypeToolEconomy?toolInventoryEntries(ids):[]),['ore-stock',0],['goods',0],...world.mineralDeposits.filter(d=>d.inventoryId&&d.inventoryId!=='ore-stock').map(d=>[d.inventoryId,0]),...(p.international?ids.map(id=>['goods:'+id,p.settlementGoodsScale]):[]),...(p.productiveInvestment?ids.map(id=>['wood:'+id,0]):[]),...(p.corridorTradePolicy==='relay'?ids.map(id=>[roadFundId(id),0]):[]),...(world.prototypeCommodityMarket?productInventoryEntries(ids,!!world.prototypePublicFinance):[]),...(world.prototypePublicFinance?ids.map(id=>[treasuryId(id),0]):[]),...(world.prototypeMerchantVentures?ventureInventoryEntries(ids):[]),...(world.prototypeHouseholdEconomy?ids.flatMap(id=>localIncomeSectors.map(sector=>[localIncomeId(id,sector),0])):[])]),accounts:new Map()})
 if(p.foodClassificationPolicy!=='legacy')initializeFoodClassification(world,ledger.snapshot())
 if(p.foodClassificationPolicy==='climate')initializeFoodClimate(world,geography)
 if(p.harvestCapacityPolicy==='residual')world.prototypeFlexibleHarvest=true
 if(p.foodMarketPolicy!=='legacy')world.prototypeClassifiedFoodMarket=foodMarketSettings(p.foodMarketPolicy==='seasonal')
 if(p.productiveLaborPolicy==='conservative')world.prototypeProductiveLabor={version:1,mode:'conservative'}
 return {world,ledgerCheckpoint:p.merchantInventoryPolicy==='owned'?initializeMerchantCheckpoint(ledger.checkpoint(),ids):ledger.checkpoint(),scenario:{kind:'provisional-fixed-earth-demo-v1',settings:p,referenceSource:earth.source,...(initialPopulationByTile!==null?{initialPopulationAllocation:[...initialPop]}:{})}}
}
export function planScenarioYear(state,geography){
 if(state.scenario?.kind!=='provisional-fixed-earth-demo-v1'||state.scenario.referenceSource!==geography.earth.source)throw new RangeError('scenario geography mismatch')
 // Pre-policy checkpoints retain historical food/farm semantics on resume;
 // founder cohorts already stored in the save are never reinitialized.
 const p=config({foodStoragePolicy:'legacy',farmAreaPolicy:'fixed',vitalRatesPolicy:'legacy',waterSupplyPolicy:'rain-only',foodCommercePolicy:'legacy',localCommercePolicy:'legacy',...state.scenario.settings}),year=state.world.year,ledger=state.ledgerCheckpoint.state
 validateFoodClassification(state.world,ledger,p.foodClassificationPolicy)
 validateFoodClimate(state.world,p.foodClassificationPolicy)
 validateClassifiedFoodMarket(state.world,p.foodMarketPolicy)
 if((p.harvestCapacityPolicy==='residual')!==(state.world.prototypeFlexibleHarvest===true)||state.world.prototypeFlexibleHarvest!==undefined&&state.world.prototypeFlexibleHarvest!==true)throw RangeError('harvest capacity policy mismatch')
 validateProductiveLaborPolicy(state.world,p.productiveLaborPolicy)
 validateToolEconomy(state.world,ledger,p.toolEconomyPolicy)
 validateFacilityEconomy(state.world,ledger,p.facilityEconomyPolicy)
 validateMerchantFacilities(state.world,ledger,p.merchantFacilityPolicy)
 validateToolPreorders(state.world,ledger,p.toolPreorderPolicy)
 validateQuarterlyWork(state.world,ledger,p.quarterlyWorkPolicy)
 validateWorkerMarket(state.world,ledger,p.workerMarketPolicy)
 validateEntrepreneur(state.world,ledger,p.entrepreneurPolicy)
 validateEntrepreneurEquipment(state.world,p.entrepreneurEquipmentPolicy)
 validateEntrepreneurStorage(state.world,p.entrepreneurStoragePolicy,ledger)
 validateMerchantAccounts(ledger,state.world.tiles.map(t=>t.id),p.merchantInventoryPolicy)
 validateAnnualMerchantOpening(state.world,ledger,p.merchantInventoryPolicy)
 validateAnnualMerchantHarvest(state.world,ledger,p.merchantInventoryPolicy)
 validateMerchantInventoryAccounting(state.world,state.ledgerCheckpoint,p.merchantInventoryPolicy)
 validateJobLots(state.world,ledger,p.jobLotPolicy)
 const climate=climateOpening(state.world,ledger)
 if(!!state.world.prototypeHouseholdEconomy!==(p.householdEconomyPolicy==='circulation'))throw new RangeError('scenario household economy mismatch')
 if(!!state.world.prototypeWarehouseProcurement!==(p.warehouseProcurementPolicy==='warehouses'))throw new RangeError('scenario warehouse procurement mismatch')
 if(!!state.world.prototypeMerchantVentures!==(p.merchantVenturePolicy==='food-backed'))throw new RangeError('scenario merchant venture mismatch')
 if(!!state.world.prototypePublicFinance!==(p.publicFinancePolicy==='governors'))throw new RangeError('scenario public finance mismatch')
 if(!!state.world.prototypeCommodityMarket!==(p.commodityMarketPolicy==='contracts'))throw new RangeError('scenario commodity market mismatch')
 if(goodsScale(state.world)!==p.settlementGoodsScale)throw new RangeError('scenario goods denomination mismatch')
 validateGeographicEconomy(state.world,geography)
 const migration=state.world.prototypePopulationMobility?planPrototypeMigration(state.world,ledger):{operations:[],moves:[],population:ledger.population,groups:state.world.entities.populationGroups}
 const barter=p.international?planPrototypeBarter(state.world,climate.ledger,p.dailyEnergy,undefined,migration.groups):{operations:[],food:climate.ledger.food}
 const wartime=new Set((state.world.entities.wars??[]).filter(w=>w.status==='active').flatMap(w=>w.parties))
 const exposure=t=>p.warEffects&&wartime.has(t.legalOwnerId)
 const vital=[],requests=[],frontiers=[],technologyAdoption=[],forests=[],warImpacts=[]
 const groups=migration.groups,groupsByTile=new Map(),woodRecipes=[]
 const fertilityRatesByLength=new Map()
 for(const g of groups){if(!groupsByTile.has(g.tileId))groupsByTile.set(g.tileId,[]);groupsByTile.get(g.tileId).push(g)}
 let sharedLabor=state.world.prototypeHouseholdEconomy?localLaborBudget(state.world,groups,[...(barter.exchanges??[]),...(barter.publicPlan?.shipments??[]),...(barter.warehousePlan?.shipments??[]),...(barter.venturePlan?.deliveries??[]),...(barter.venturePlan?.carrierShipments??[])]):null
 reserveVentureWorkers(sharedLabor,barter.venturePlan)
 if(state.world.prototypeQuarterlyWork){const work=planQuarterlyWork(state.world,climate.ledger,barter,migration,sharedLabor,p.dailyEnergy);appendQuarterlyWork(barter,work);if(p.merchantInventoryPolicy==='owned')sharedLabor=appendAnnualMerchantOpening(state.world,ledger,climate,barter,migration,sharedLabor,work,p.dailyEnergy).labor}
 const beforeFarm=barter.harvestEdges?structuredClone(sharedLabor):null
 function agriculturePlan(reserves=new Map(),areaCaps=new Map()){
 if(beforeFarm)sharedLabor=structuredClone(beforeFarm)
 const fishing=new Map()
 const farmAreas=new Map(state.world.tiles.map(t=>{
  if(!sharedLabor)return [t.id,effectiveFarmArea(t.historicalLandKm2,p.cultivatedFraction,groupsByTile.get(t.id)??[],p.farmAreaPolicy,p.farmAreaPerWorkingAgeKm2)]
  const l=sharedLabor.get(t.id)
  if(state.world.prototypeFoodClimate){const n=fishingWorkers(t.foodClimate,l.remaining);fishing.set(t.id,n);takeLocalLabor(l,'farm',n)}
  const area=Math.min(areaCaps.get(t.id)?.area??Infinity,householdFarmArea(t,t.historicalLandKm2*p.cultivatedFraction,l.remaining-(reserves.get(t.id)??0),p.farmAreaPerWorkingAgeKm2,migration.population.get(t.id)*p.dailyEnergy*360,!!state.world.prototypePublicFinance))
  takeLocalLabor(l,'farm',farmLaborRequirement(area,p.farmAreaPerWorkingAgeKm2));return [t.id,area]
 }))
 const basin=planGeographicWater(state.world,geography,p,farmAreas)
 const river=planPublicRiverIrrigation(state.world,geography,p,farmAreas,basin.volumes,t=>prototypeTechnologyEffect(t,'irrigation'))
 const agriculture=new Map(),harvests=new Map()
 for(const tile of state.world.tiles){
  const id=tile.id,q=geography.runtime.tile(id)
  const ag=geography.adapter.agriculturalInput(id,{id,total:tile.areaKm2,land:tile.historicalLandKm2,cultivatedKm2:farmAreas.get(id),fertility:tile.environment.fertility},(h,g)=>({potentialYieldPerKm2:p.potentialYieldPerKm2*(1+.25*prototypeTechnologyEffect(tile,'irrigation')),temperatureSuitability:Math.max(.1,1-Math.abs(g.climate.annualTemperatureC-20)/60)}))
  const {fertility,...input}=ag
  const waterDemand=Math.max(1,ag.area*1000),rainfallWater=Math.max(0,q.climate.annualPrecipitationMm*ag.area),irrigationWater=river.water.get(id)??0,waterAvailable=basin.volumes.get(id)??(rainfallWater+irrigationWater)
  Object.assign(input,{waterDemand,waterAvailable,inputs:{labor:exposure(tile)?.8:1,seed:1,energy:1,materials:state.world.prototypeToolEconomy?cropToolFactor(state.world,ledger,id,farmLaborRequirement(farmAreas.get(id),p.farmAreaPerWorkingAgeKm2)):1},imports:0,exports:0,reserveRelease:0,loss:0,days:360,dailyEnergy:p.dailyEnergy})
  if(state.world.prototypeFoodClimate)input.supplementalProduction=fishingProduction(tile.foodClimate,fishing.get(id),input.inputs.labor)
  const projection=annualFoodPopulationProjection({...input,fertility,population:migration.population.get(id)})
  agriculture.set(id,{input,projection,waterDemand,waterAvailable,irrigationWater})
  harvests.set(id,{amount:Math.floor(projection.produced),fishing:input.supplementalProduction??0})
 }
 return {fishing,basin,river,agriculture,harvests}
 }
 let productionPlan=agriculturePlan(),productiveLabor=null,areaCaps=new Map()
 if(p.productiveLaborPolicy==='conservative'){
  const initial=productionPlan
  for(const t of state.world.tiles){
   const h=initial.harvests.get(t.id),c=conservativeCropAreaCap({input:initial.agriculture.get(t.id).input,harvest:h.amount,fishing:h.fishing,basinAllocated:initial.basin.volumes.has(t.id),areaPerWorker:p.farmAreaPerWorkingAgeKm2})
   if(c)areaCaps.set(t.id,c)
  }
  if(areaCaps.size){
   productionPlan=agriculturePlan(new Map(),areaCaps)
   if(!harvestPreserved(initial,productionPlan)){
    // Conservative rollback: abandon fixed-water cuts if any tile loses
    // a single kcal, then try zero-crop cuts only, otherwise restore baseline.
    areaCaps=new Map([...areaCaps].filter(([,c])=>c.reason==='zero-crop'))
    productionPlan=agriculturePlan(new Map(),areaCaps)
    if(!harvestPreserved(initial,productionPlan)){areaCaps.clear();productionPlan=agriculturePlan()}
   }
  }
  productiveLabor=summarizeProductiveLabor(initial,productionPlan,areaCaps,state.world.tiles,p.farmAreaPerWorkingAgeKm2)
 }
 if(barter.harvestEdges?.length){
  // A tentative market on a detached ledger asks how much affordable
  // transport work would actually be hired. No speculative food or income
  // is credited. Only projected paid demand may displace crop workers.
  const trialLabor=structuredClone(sharedLabor)
  for(const [id,l] of trialLabor){
   const crop=l.farm-(productionPlan.fishing.get(id)??0),spare=harvestTradeReserve(barter,{remaining:l.remaining+crop},id),extra=Math.max(0,Math.min(crop,spare-l.remaining))
   l.farm-=extra;l.remaining+=extra
  }
  const trialOpening={...barter,classifiedFoodRows:structuredClone(barter.classifiedFoodRows)}
  planHarvestMarket(state.world,ledger,climate,trialOpening,migration.operations,productionPlan.harvests,trialLabor,migration.population,p.dailyEnergy)
  const reserves=new Map()
  for(const [id,l] of trialLabor){
   const old=sharedLabor.get(id),needed=Math.max(0,l.transport-old.transport-old.remaining)
   if(needed)reserves.set(id,needed)
  }
  if(reserves.size)productionPlan=agriculturePlan(reserves,areaCaps)
 }
 const {fishing,basin,river,agriculture,harvests}=productionPlan
 const seasonal=barter.harvestEdges?planHarvestMarket(state.world,ledger,climate,barter,migration.operations,harvests,sharedLabor,migration.population,p.dailyEnergy):null
 for(const tile of state.world.tiles){
  const id=tile.id,local=groupsByTile.get(id)??[],f=local.find(g=>g.sex==='female'),m=local.find(g=>g.sex==='male')
  if(local.length!==2||!f||!m)throw new RangeError('scenario groups')
  const {input,projection,waterDemand,waterAvailable,irrigationWater}=agriculture.get(id)
  const openingStock=seasonal?seasonal.food.get(id):barter.food.get(id),bounded=p.foodStoragePolicy==='bounded',spoilage=bounded&&!state.world.prototypeFoodClimate?openingStorageLoss(openingStock,p.foodSpoilageRate):0
  const foodHarvest=seasonal?0:bounded?count(Math.floor(projection.produced),'harvest'):projection.produced
  const food=projection.demand===0?1:Math.min(1,(openingStock-spoilage+foodHarvest)/projection.demand)
  let fertilityRates=fertilityRatesByLength.get(f.cohorts.length)
  if(!fertilityRates){fertilityRates=scenarioFertilityRates(f.cohorts.length,p.vitalRatesPolicy,p.birthRate);fertilityRatesByLength.set(f.cohorts.length,fertilityRates)}
  // In the new annual approximation severe food shortage suppresses fertility.
  // No adjustment to the legacy control or to actual conservation accounting.
  const births=stochasticPopulationRound(expectedBirths(f.cohorts,fertilityRates,1)*(p.vitalRatesPolicy==='age-specific'?food:1),draw(p.seed,year,id,'birth'))
  const femaleBirths=stochasticPopulationRound(births/2,draw(p.seed,year,id,'sex'))
  let deaths=0,warDeaths=0,naturalDeaths=0,shortageDeaths=0
  const atWar=exposure(tile),mortality=[]
  const probabilities=i=>{const band=scenarioMortalityBand(i,p.vitalRatesPolicy);if(!mortality[band]){const rates=[scenarioNaturalHazard(band,p.vitalRatesPolicy,p.baseMortality),p.shortageMortality*(1-food)];if(atWar)rates.push(.015);const q=competingHazardProbabilities(rates,1);mortality[band]=[q.none,...q.events]}return mortality[band]}
  for(const g of [f,m]){
   const cohortDeaths=g.cohorts.map((n,i)=>{if(n===0)return 0;const a=allocatePopulation(n,probabilities(i),draw(p.seed,year,g.id,'death:'+i));naturalDeaths+=a[1];shortageDeaths+=a[2];if(atWar)warDeaths+=a[3];return n-a[0]})
   const total=cohortDeaths.reduce((a,b)=>a+b,0);deaths+=total
   vital.push({id:g.id,births:g===f?femaleBirths:births-femaleBirths,deaths:total,cohortDeaths})
  }
  if(exposure(tile))warImpacts.push({tileId:id,warDeaths,laborFactor:.8})
  if(basin.volumes.has(id))delete input.waterAvailable
  const closingPopulation=migration.population.get(id)+births-deaths
  const discarded=bounded?annualFoodDiscard({openingStock,harvest:foodHarvest,demand:Math.ceil(projection.demand),spoilage,closingPopulation,dailyEnergy:p.dailyEnergy,storageYears:p.foodStorageYears}):0
  const vitalEvidence={naturalDeaths,shortageDeaths,warDeaths,foodDemand:Math.ceil(projection.demand),waterDemand,waterAvailable,irrigationWater,riverContacts:river.contacts.get(id)??0,waterMode:basin.volumes.has(id)?'basin':river.contacts.has(id)?'river-proxy':'rain-only'}
  requests.push({id,input,soil:{improvement:0,degradation:0},realized:{births,deaths,discarded},...(state.world.prototypeFoodClimate?{fishingWorkers:fishing.get(id)}:{}),...(state.scenario.settings.vitalRatesPolicy!==undefined||state.scenario.settings.waterSupplyPolicy!==undefined?{vitalEvidence}:{})})
  frontiers.push({id,governance:tile.annualSocial.government.institutionTrust})
  technologyAdoption.push({id,technologyId:'tool',conditions:food,capacity:1})
  const forest=tile.environment.forest,woodId='wood:'+id
  // Opening biomass threshold prevents exhausting the forest; actual
  // removals enter the matching timber inventory before industry runs.
  const localWood=p.productiveInvestment&&ledger.industrialInventory.has(woodId)
  const harvest=(!sharedLabor||sharedLabor.get(id).remaining>0)&&localWood&&forest.area>0&&forest.biomass>=Math.max(1,forest.capacity*.5)&&food>=1&&migration.population.get(id)>0&&tile.settlementIds?.length?1:0
  if(sharedLabor)takeLocalLabor(sharedLabor.get(id),'extraction',harvest)
  forests.push({id,harvest,damage:0,planting:0,...(harvest?{inventoryId:woodId}:{})})
  if(localWood&&(harvest||ledger.industrialInventory.get(woodId)>0)){
   const labor=sharedLabor?Math.min(sharedLabor.get(id).remaining,harvest+ledger.industrialInventory.get(woodId)):migration.population.get(id)*(exposure(tile)?.8:1),potential=configuredIndustrialOutput({productivity:1+tile.technologyAdoption.tool+.5*prototypeTechnologyEffect(tile,'craft-tools'),capital:tile.annualSocial.capital,labor,facility:10,inputs:[]})
   if(sharedLabor)takeLocalLabor(sharedLabor.get(id),'industry',Math.min(labor,Math.floor(potential),10))
   woodRecipes.push({id:'woodcraft:'+id,potential,facility:10,laborLimit:sharedLabor?Math.min(labor,Math.floor(potential),10):labor,transportLimit:10*(tile.infrastructureCondition??1),fundingLimit:10,inputs:[{id:woodId,perBatch:1}],outputs:[{id:'goods:'+id,perBatch:p.settlementGoodsScale}]})
  }
 }
 const tilesById=new Map(state.world.tiles.map(t=>[t.id,t])),minerals=[],recipes=[]
 const credit=configuredLending({eligible:p.currencyEligible,equity:10,riskWeightedAssets:100,newRiskWeight:1,liquidityLimit:100,borrowerLimit:100})
 const localEconomy=state.world.geographicEconomy?.resources===true
 const tp=state.world.prototypeToolEconomy,remainingTools=new Map(tp?state.world.tiles.map(t=>[t.id,Math.max(0,ledger.industrialInventory.get(toolId(t.id))-farmToolNeed(tp,farmLaborRequirement(agriculture.get(t.id).input.area,p.farmAreaPerWorkingAgeKm2)))]):[])
 const mineCapacity=new Map(state.world.prototypeFacilityEconomy?state.world.tiles.map(t=>[t.id,t.facilityCapacity.mine]):[])
 for(const deposit of state.world.mineralDeposits){
  const tile=tilesById.get(deposit.tileId),adoption=tile.technologyAdoption.tool,inventoryId=deposit.inventoryId??'ore-stock',labor=sharedLabor?sharedLabor.get(tile.id).remaining:ledger.population.get(tile.id)*(exposure(tile)?.8:1)
  const output=configuredIndustrialOutput({productivity:1+adoption+.5*prototypeTechnologyEffect(tile,'craft-tools'),capital:tile.annualSocial.capital,labor,facility:100,inputs:[]})
  const travel=configuredRoadTime(1,output,Math.max(1,100*(tile.infrastructureCondition??1)*(1+prototypeTechnologyEffect(tile,'roadcraft')))),limit=Math.min(mineCapacity.get(tile.id)??p.annualExtraction,ledger.reserves.get(deposit.id),deposit.known,...(sharedLabor?[sharedLabor.get(tile.id).remaining]:[])),extraction=mineToolLimit(state.world,remainingTools.get(tile.id),limit)
  if(mineCapacity.has(tile.id))mineCapacity.set(tile.id,mineCapacity.get(tile.id)-extraction)
  if(tp)remainingTools.set(tile.id,Math.max(0,remainingTools.get(tile.id)-mineToolNeed(tp,extraction)))
  if(sharedLabor)takeLocalLabor(sharedLabor.get(tile.id),'extraction',extraction)
  const recipeLabor=sharedLabor?Math.min(sharedLabor.get(tile.id).remaining,extraction+ledger.industrialInventory.get(inventoryId),Math.floor(output),100):labor
  if(sharedLabor)takeLocalLabor(sharedLabor.get(tile.id),'industry',recipeLabor)
  minerals.push({id:deposit.id,discovered:0,extracted:extraction,inventoryId})
  if(extraction||ledger.industrialInventory.get(inventoryId)>0||!localEconomy)recipes.push({id:deposit.id==='ore'?'goods':'goods:'+tile.id,potential:output,facility:100,laborLimit:recipeLabor,transportLimit:100/travel,fundingLimit:credit??100,inputs:[{id:inventoryId,perBatch:1}],outputs:[{id:p.genesis||localEconomy&&p.international||sharedLabor?'goods:'+tile.id:'goods',perBatch:p.settlementGoodsScale}]})
 }
 return {...(productiveLabor?{productiveLabor}:{}),requests,warImpacts,transfers:[...barter.operations,...migration.operations,...(seasonal?.operations??[])],economy:{recipes:[...recipes,...woodRecipes]},environment:{farmWater:basin.farmWater,resources:{water:basin.water,forests,minerals}},dynamics:{frontiers,technologyAdoption},populationPlan:{vital,moves:migration.moves},socialPolicy:{enabled:true,peaceVerified:p.peaceVerified,currencyEligible:p.currencyEligible,stateFormationReview:p.stateFormationReview,majorEvents:p.majorEvents,international:p.international,warEffects:p.warEffects}}
}

export function advanceScenarioState(state,geography,years=1,{onProfile,shareImmutableHistory=false,onEmergence,onMerchantRemotePreview}={}){
 count(years,'years')
 if(onMerchantRemotePreview!==undefined&&typeof onMerchantRemotePreview!=='function')throw new TypeError('merchant remote preview callback required')
 if(onEmergence!==undefined&&typeof onEmergence!=='function')throw new TypeError('emergence callback required')
 if(onProfile!==undefined&&typeof onProfile!=='function')throw new TypeError('profile callback required')
 let next=state
 for(let i=0;i<years;i++){
  const start=onProfile?performance.now():0
  const p=planScenarioYear(next,geography)
  const planned=onProfile?performance.now():0
  let commitStages
  next=commitAnnualTileAgriculture(next,next.world.year,p.requests,p.transfers,p.economy,p.environment,p.dynamics,p.populationPlan,p.socialPolicy,{shareImmutableHistory,onMerchantRemotePreview,onEmergence:onEmergence&&p.productiveLabor?e=>onEmergence({...e,productiveLabor:p.productiveLabor}):onEmergence,...(onProfile?{onProfile:s=>{commitStages=s}}:{})}).state
  if(onProfile)onProfile({year:next.world.year,planMs:planned-start,commitMs:performance.now()-planned,commitStages})
 }
 return next
}

