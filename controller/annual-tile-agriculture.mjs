import {observeMerchantRemoteOpening} from './prototype-merchant-remote-observation.mjs'
import {applyMerchantInventoryAccounting,validateMerchantInventoryAccounting} from './prototype-merchant-inventory-accounting.mjs'
import {planAnnualMerchantHarvest,applyAnnualMerchantHarvest,validateAnnualMerchantHarvest} from './prototype-merchant-annual-harvest.mjs'
import {appendAnnualMerchantOpening,applyAnnualMerchantOpening,validateAnnualMerchantOpening} from './prototype-merchant-annual-opening.mjs'
import {validateMerchantAccounts} from './prototype-merchant-checkpoint.mjs'
import {validateEntrepreneurStorage} from './prototype-entrepreneur-storage.mjs'
import {validateEntrepreneurEquipment} from './prototype-entrepreneur-equipment.mjs'
import {validateEntrepreneur} from './prototype-entrepreneur.mjs'
import {validateJobLots} from './prototype-job-lots.mjs'
import {planQuarterlyWork,appendQuarterlyWork,applyQuarterlyWork,validateQuarterlyWork} from './prototype-quarterly-work.mjs'
import {planToolPreorders,applyToolPreorders,validateToolPreorders} from './prototype-tool-preorders.mjs'
import {planMerchantFacilities,applyMerchantFacilities,validateMerchantFacilities} from './prototype-merchant-facilities.mjs'
import {planFacilityEconomy,applyFacilityEconomy,validateFacilityEconomy} from './prototype-facility-economy.mjs'
import {cropToolFactor,planToolEconomy,applyToolEconomy,validateToolEconomy} from './prototype-tool-economy.mjs'
import {validateProductiveLaborPolicy} from './prototype-productive-labor.mjs'
import {auditPurchasingPower} from './prototype-purchasing-power-audit.mjs'
import {planHarvestMarket} from './prototype-harvest-market.mjs'
import {annualFoodPopulationProjection} from '../engine/src/models/food-population-connection.mjs'
import {applyClassifiedFoodMarket,validateClassifiedFoodMarket} from './prototype-classified-food-market.mjs'
import {validateFoodClimate,climateOpening,fishingWorkers,fishingProduction,climateHarvestLots} from './prototype-food-climate.mjs'
import {advanceFoodClassification,validateFoodClassification} from './prototype-food-classification.mjs'
import {applyWarehouseMarket,validateWarehouseMarket} from './prototype-warehouse-procurement.mjs'
import {reserveVentureWorkers,planVentureOutput,applyMerchantVentures,validateMerchantVentures} from './prototype-merchant-ventures.mjs'
import {applyPublicFinance,validatePublicFinance} from './prototype-public-finance.mjs'
import {observeFinishedGoods} from './barter-diagnostics.mjs'
import {createEmergenceAudit,summarizeEmergence} from './emergence-diagnostics.mjs'
import {cloneScenarioWorld,sealScenarioChronicle} from './clone-world.mjs'
import {planPrototypeFinance,applyPrototypeFinance,validatePrototypeFinance,updatePrototypeBankBalances,planPrototypeCommodityBanks,applyPrototypeCommodityBanks} from './prototype-finance.mjs'
import {planPrototypeCommunityEnterprises,applyPrototypeEnterprises,validatePrototypeEnterprises} from './prototype-enterprises.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {regionalAnnualProposal} from '../engine/src/engine/regional-annual-proposal.mjs'
import {configuredSoilFertility} from '../engine/src/models/configured-environment.mjs'
import {industrialProductionProposal} from '../engine/src/engine/industrial-production-proposal.mjs'
import {commodityTradeProposal} from '../engine/src/engine/commodity-trade-proposal.mjs'
import {applyAnnualTileDynamics} from './annual-tile-dynamics.mjs'
import {annualResourceProposal,applyAnnualResources,annualFarmWaterAllocations} from './annual-resources.mjs'
import {updateAnnualPopulationGroups} from './annual-population-groups.mjs'
import {applyAnnualSocialProfiles} from './annual-social.mjs'
import {applyPrototypePartyTransitions} from './prototype-party-transitions.mjs'
import {applyPrototypePartySupport} from './prototype-party-support.mjs'
import {commitRegionalPriceEvidence} from './prototype-regional-prices.mjs'
import {applyPrototypeCarrierHistory} from './prototype-local-commerce.mjs'
import {applyPrototypeEconomicTransitions,applyPrototypeCommodityMoney,applyPrototypeCommoditySettlement} from './prototype-economic-transitions.mjs'
import {planPrototypeBarter,applyPrototypeInternational,validatePrototypeRegions} from './prototype-international.mjs'
import {validatePrototypePoliticalState} from './prototype-effects.mjs'
import {applyPrototypeSettlements} from './prototype-settlements.mjs'
import {planPrototypeMigration,recordPrototypeMigration} from './prototype-migration.mjs'
import {applyPrototypeScience} from './prototype-science.mjs'
import {localLaborBudget,takeLocalLabor,farmLaborRequirement,recipeLocalTile,planLocalHouseholdEconomy,applyLocalHouseholdEvidence,validateLocalHouseholdEconomy} from './prototype-household-economy.mjs'
import {planCommodityMarket,applyCommodityMarket,validateCommodityMarket} from './prototype-commodity-market.mjs'
import {planWorkerSavings,applyWorkerSavings,validateWorkerMarket} from './prototype-worker-market.mjs'
import {validateTransportGrowth} from './prototype-transport-growth.mjs'
import {planPrototypeInvestment,applyPrototypeInvestment} from './prototype-investment.mjs'
import {updatePrototypeCivilizationHistory,applyPrototypeAuthorityDecisions,planPrototypeAuthorityDecisions} from './prototype-civilization-history.mjs'
import {count,fraction} from '../engine/src/models/numeric.mjs'
// C-008 / SM04 / SM16: a scoped annual controller, not the general world tick.
// Historical fertility is owned by permanent tiles; all participating stocks
// must be keyed by those same IDs, never by mutable computational regions.
// The caller must authorize inputs and transfer operations before this boundary.
export function commitAnnualTileAgriculture(state,expectedYear,requests,transfers=[],economy={},environment={},dynamics={},populationPlan=undefined,socialPolicy={}, {onProfile,shareImmutableHistory=false,onEmergence,onMerchantRemotePreview}={}){
 if(onEmergence!==undefined&&typeof onEmergence!=='function')throw TypeError('emergence callback')
 const emergence=onEmergence?createEmergenceAudit():undefined
 if(emergence&&state.scenario?.corridorTracePaths)emergence.barter.corridorTracePaths=state.scenario.corridorTracePaths
 if(onProfile!==undefined&&typeof onProfile!=='function')throw TypeError('controller profile callback')
 const stages={},mark=onProfile?(()=>{let prior=performance.now();return key=>{const now=performance.now();stages[key]=now-prior;prior=now}})():()=>{}
 const {world,ledgerCheckpoint}=state
 if(!environment||typeof environment!=='object'||Array.isArray(environment)||Object.keys(environment).some(k=>!['inactiveSoil','resources','farmWater'].includes(k)))throw new RangeError('invalid environment request')
 const {inactiveSoil=[]}=environment
 if(!Array.isArray(inactiveSoil))throw new RangeError('invalid inactive soil requests')
 if(!economy||typeof economy!=='object'||Array.isArray(economy)||Object.keys(economy).some(k=>!['recipes','trades','finance','enterprises'].includes(k)))throw new RangeError('invalid economy request')
 const {recipes=[],trades=[],finance=[],enterprises=[]}=economy
 if(!Array.isArray(recipes)||!Array.isArray(trades)||!Array.isArray(enterprises))throw new RangeError('invalid economic operations')
 count(expectedYear,'expected year')
 if(!world||world.year!==expectedYear||!Array.isArray(world.tiles))throw new RangeError('stale or invalid world')
 const nextYear=count(expectedYear+1,'next year')
 const tiles=new Map()
 for(const t of world.tiles){if(typeof t.id!=='string'||!t.id||tiles.has(t.id))throw new RangeError('invalid permanent tile');tiles.set(t.id,t)}
 const ledger=ConservationLedger.restore(ledgerCheckpoint),before=ledger.snapshot()
 validateFoodClassification(world,before,state.scenario?.settings?.foodClassificationPolicy)
 validateFoodClimate(world,state.scenario?.settings?.foodClassificationPolicy)
 validateClassifiedFoodMarket(world,state.scenario?.settings?.foodMarketPolicy)
 validateProductiveLaborPolicy(world,state.scenario?.settings?.productiveLaborPolicy??'legacy')
 validateToolEconomy(world,before,state.scenario?.settings?.toolEconomyPolicy??'legacy')
 validateFacilityEconomy(world,before,state.scenario?.settings?.facilityEconomyPolicy??'legacy')
 validateMerchantFacilities(world,before,state.scenario?.settings?.merchantFacilityPolicy??'legacy')
 validateToolPreorders(world,before,state.scenario?.settings?.toolPreorderPolicy??'legacy')
 validateQuarterlyWork(world,before,state.scenario?.settings?.quarterlyWorkPolicy??'legacy')
 validateJobLots(world,before,state.scenario?.settings?.jobLotPolicy??'legacy')
 validateTransportGrowth(world,state.scenario?.settings?.transportGrowthPolicy??'legacy')
 validateWorkerMarket(world,before,state.scenario?.settings?.workerMarketPolicy??'legacy')
 validateEntrepreneur(world,before,state.scenario?.settings?.entrepreneurPolicy??'legacy')
 validateEntrepreneurEquipment(world,state.scenario?.settings?.entrepreneurEquipmentPolicy??'legacy')
 validateEntrepreneurStorage(world,state.scenario?.settings?.entrepreneurStoragePolicy??'legacy',before)
 const merchantPolicy=state.scenario?.settings?.merchantInventoryPolicy??'legacy'
 validateAnnualMerchantOpening(world,before,merchantPolicy)
 validateAnnualMerchantHarvest(world,before,merchantPolicy)
 validateMerchantInventoryAccounting(world,ledgerCheckpoint,merchantPolicy)
 const climate=climateOpening(world,before)
 const merchantStocks=validateMerchantAccounts(before,world.tiles.map(t=>t.id),state.scenario?.settings?.merchantInventoryPolicy??'legacy')
 const active=new Set([...before.population.keys(),...[...before.food.keys()].filter(id=>!merchantStocks.has(id))])
 if(!Array.isArray(requests)||requests.length!==active.size||!active.size)throw new RangeError('all active tiles required')
 const water=annualFarmWaterAllocations(world,environment.resources?.water,environment.farmWater??[])
 if([...water.keys()].some(id=>!active.has(id)))throw new RangeError('farm water requires active tile')
 const closing=new Map(),regions=[],vitalEvidenceByTile=new Map(),fishingByTile=new Map()
 for(const request of requests){
  const {id,input,soil,realized,overrides={},vitalEvidence}=request
  if(!active.has(id)||closing.has(id)||!before.population.has(id)||!before.food.has(id)||!tiles.has(id))throw new RangeError('invalid active tile')
  if(Object.hasOwn(input,'fertility')||Object.hasOwn(input,'population')||Object.hasOwn(soil,'current')||Object.hasOwn(soil,'years'))throw new RangeError('controller owns opening state and annual duration')
  if(world.prototypeFoodClimate){
   const n=count(request.fishingWorkers,'fishing workers')
   if(input.supplementalProduction!==fishingProduction(tiles.get(id).foodClimate,n,input.inputs.labor))throw new RangeError('unauthorized fishing output')
   fishingByTile.set(id,n)
  }else if(Object.hasOwn(input,'supplementalProduction')||Object.hasOwn(request,'fishingWorkers'))throw new RangeError('food climate policy required')
  if(world.prototypeToolEconomy&&input.inputs.materials!==cropToolFactor(world,before,id,farmLaborRequirement(input.area,state.scenario.settings.farmAreaPerWorkingAgeKm2)))throw RangeError('unverified crop tool factor')
  if(input.days!==360)throw new RangeError('360-day calendar required')
  const fertility=fraction(tiles.get(id).environment?.fertility,'historical fertility')
  closing.set(id,configuredSoilFertility({...soil,current:fertility,years:1},overrides.sm16??{}))
  if(water.has(id)&&Object.hasOwn(input,'waterAvailable'))throw new RangeError('basin allocation owns water availability')
  if(Object.hasOwn(tiles.get(id),'historicalLandKm2')){
   const land=tiles.get(id).historicalLandKm2,forest=tiles.get(id).environment?.forest?.area??0
   if(!Number.isFinite(land)||land<0||land>tiles.get(id).areaKm2||!Number.isFinite(input.area)||input.area<0||input.area+forest>land)throw new RangeError('historical land use overallocated')
  }
  if(vitalEvidence!==undefined){
   const e=vitalEvidence
   if(!e||!['rain-only','river-proxy','basin'].includes(e.waterMode)||['naturalDeaths','shortageDeaths','warDeaths','foodDemand','riverContacts'].some(k=>!Number.isSafeInteger(e[k])||e[k]<0)||['waterDemand','waterAvailable','irrigationWater'].some(k=>!Number.isFinite(e[k])||e[k]<0)||e.naturalDeaths+e.shortageDeaths+e.warDeaths!==realized.deaths||e.waterDemand!==input.waterDemand||e.waterAvailable!==(water.has(id)?water.get(id):input.waterAvailable)||e.irrigationWater>e.waterAvailable||e.waterMode!=='river-proxy'&&e.irrigationWater!==0)throw new RangeError('invalid vital evidence')
   vitalEvidenceByTile.set(id,structuredClone(e))
  }
  regions.push({id,input:{...input,...(water.has(id)?{waterAvailable:water.get(id)}:{}),fertility},realized,overrides:overrides.sm04??{}})
 }
 // SM16 may also update explicitly selected nonagricultural permanent tiles.
 // Never create a stock/account or infer fertility for ocean/reference-only tiles.
 for(const request of inactiveSoil){
  const {id,soil,overrides={}}=request
  if(!tiles.has(id)||active.has(id)||closing.has(id))throw new RangeError('invalid or duplicate inactive tile')
  if(Object.hasOwn(soil,'current')||Object.hasOwn(soil,'years'))throw new RangeError('controller owns opening state and annual duration')
  const fertility=fraction(tiles.get(id).environment?.fertility,'historical fertility')
  closing.set(id,configuredSoilFertility({...soil,current:fertility,years:1},overrides))
 }
 // Existing proposal validates all transfer and local stock operations on a
 // detached ledger. Any error leaves caller-owned world and checkpoint intact.
 let exchanges=[],authorized=[],priceQuotes=null,publicPlan=null,venturePlan=null,warehousePlan=null,classifiedFoodRows=null,openingBarter=null,seasonal=null,seasonalLabor=null,quarterlyWork=null,merchantOpeningRows=new Map()
 const migration=world.prototypePopulationMobility?planPrototypeMigration(world,before):null
 if(socialPolicy.international===true){
  if(!world.regions||!regions.every(r=>r.input.dailyEnergy===regions[0].input.dailyEnergy))throw Error('international scenario requires regions and common energy unit')
  validatePrototypeRegions(world)
  const plan=planPrototypeBarter(world,climate.ledger,regions[0].input.dailyEnergy,emergence?.barter,migration?.groups??world.entities.populationGroups)
  openingBarter=plan
  authorized=plan.operations
  exchanges=plan.exchanges;priceQuotes=plan.priceQuotes??null;publicPlan=plan.publicPlan??null;venturePlan=plan.venturePlan??null;warehousePlan=plan.warehousePlan??null;classifiedFoodRows=plan.classifiedFoodRows??null
 }
 if(migration){authorized=[...authorized,...migration.operations];if(JSON.stringify(populationPlan?.moves)!==JSON.stringify(migration.moves))throw Error('unverified group migration')}
 if(world.prototypeClassifiedFoodMarket?.seasonal){
  if(!openingBarter?.harvestEdges)throw Error('harvest market requires international barter')
  const groups=migration?.groups??world.entities.populationGroups,population=migration?.population??before.population,harvests=new Map()
  seasonalLabor=localLaborBudget(world,groups,[...exchanges,...(publicPlan?.shipments??[]),...(warehousePlan?.shipments??[]),...(venturePlan?.deliveries??[]),...(venturePlan?.carrierShipments??[])])
  reserveVentureWorkers(seasonalLabor,venturePlan)
  if(world.prototypeQuarterlyWork){quarterlyWork=planQuarterlyWork(world,climate.ledger,openingBarter,migration,seasonalLabor,regions[0].input.dailyEnergy);appendQuarterlyWork(openingBarter,quarterlyWork);if(merchantPolicy==='owned'){const m=appendAnnualMerchantOpening(world,before,climate,openingBarter,migration,seasonalLabor,quarterlyWork,regions[0].input.dailyEnergy);seasonalLabor=m.labor;merchantOpeningRows=m.rows}authorized=[...openingBarter.operations,...(migration?.operations??[])]}
  if(onMerchantRemotePreview&&merchantPolicy==='owned')onMerchantRemotePreview(observeMerchantRemoteOpening(world,before,climate,openingBarter,migration,seasonalLabor,merchantOpeningRows,regions[0].input.dailyEnergy))
  for(const r of regions){
   const l=seasonalLabor.get(r.id),n=fishingByTile.get(r.id)
   if(n!==fishingWorkers(tiles.get(r.id).foodClimate,l.remaining))throw new RangeError('unverified fishing labor allocation')
   takeLocalLabor(l,'farm',n);takeLocalLabor(l,'farm',farmLaborRequirement(r.input.area,state.scenario.settings.farmAreaPerWorkingAgeKm2))
   const projection=annualFoodPopulationProjection({...r.input,population:population.get(r.id)},r.overrides)
   harvests.set(r.id,{amount:Math.floor(projection.produced),fishing:r.input.supplementalProduction})
  }
  seasonal=planHarvestMarket(world,before,climate,openingBarter,migration?.operations??[],harvests,seasonalLabor,population,regions[0].input.dailyEnergy)
  exchanges=[...exchanges,...seasonal.exchanges]
  if(emergence)emergence.harvestMarket=seasonal.audit
 }
 if((socialPolicy.international===true||migration)&&JSON.stringify(transfers)!==JSON.stringify([...authorized,...(seasonal?.operations??[])]))throw Error('unverified barter or migration operations')
 mark('openingValidationAndTransfers')
 const proposal=regionalAnnualProposal(climate.ledger,regions,seasonal?authorized:transfers,{allowBarter:socialPolicy.international===true,allowOpeningProduction:!!world.prototypeJobLots,afterHarvestTransfers:seasonal?.operations??null})
 for(const [i,r] of regions.entries()){const e=vitalEvidenceByTile.get(r.id);if(e&&e.foodDemand!==Math.ceil(proposal.proposals[i].projection.demand))throw new RangeError('vital evidence demand mismatch')}
 const climateHarvest=new Map(),regionById=new Map(regions.map(r=>[r.id,r]))
 if(world.prototypeFoodClimate){
  for(const op of proposal.operations)if(op.kind==='recordHarvest'){
   const r=regionById.get(op.source),lots=climateHarvestLots(op.amount,r.input.supplementalProduction,tiles.get(op.source).foodClimate)
   op.foodLots=lots;climateHarvest.set(op.source,lots)
  }
  // Climate storage loss was already charged before trade. The remaining
  // local discard is only annual reserve overflow. Eat fresh food first,
  // then discard the excess, rather than throwing away usable fresh food
  // while consuming more durable stock. Aggregate closing balance unchanged.
  for(let i=0;i+1<proposal.operations.length;i++){
   const a=proposal.operations[i],b=proposal.operations[i+1]
   if(a.kind==='discardFood'&&b.kind==='consumeFood'&&a.source===b.source){proposal.operations[i]=b;proposal.operations[i+1]=a;i++}
  }
 }
 mark('localPhysicalProposal')
 // Provisional deterministic ordering: transfers/harvest, production, then sales.
 // All subproposals see the preceding preview, and one journal entry commits all.
 const resources=annualResourceProposal(world,proposal.next,environment.resources??{})
 let resourceNext=proposal.next
 if(resources.operations.length){const resourcePreview=new ConservationLedger(resourceNext);resourcePreview.commit('resource-preview',resources.operations);resourceNext=resourcePreview.snapshot()}
 let labor,food
 if(world.prototypeHouseholdEconomy){
  labor=seasonalLabor??localLaborBudget(world,migration?.groups??world.entities.populationGroups,[...exchanges,...(publicPlan?.shipments??[]),...(warehousePlan?.shipments??[]),...(venturePlan?.deliveries??[]),...(venturePlan?.carrierShipments??[])]);food=new Map()
  if(!seasonalLabor)reserveVentureWorkers(labor,venturePlan)
  for(const [i,r] of regions.entries()){
   if(!seasonalLabor&&world.prototypeFoodClimate){const l=labor.get(r.id),n=fishingByTile.get(r.id);if(n!==fishingWorkers(tiles.get(r.id).foodClimate,l.remaining))throw new RangeError('unverified fishing labor allocation');takeLocalLabor(l,'farm',n)}
   const p=proposal.proposals[i],harvest=Math.floor(p.projection.produced),consumed=p.consumption.consumed,demand=Math.ceil(p.projection.demand)
   if(!seasonalLabor)takeLocalLabor(labor.get(r.id),'farm',farmLaborRequirement(r.input.area,state.scenario.settings.farmAreaPerWorkingAgeKm2))
   food.set(r.id,{harvest,consumed,unmet:demand-consumed,openingFood:Math.max(0,p.next.food-harvest+consumed+r.realized.discarded),openingPopulation:p.next.population-r.realized.births+r.realized.deaths})
  }
  const deposits=new Map(world.mineralDeposits.map(d=>[d.id,d.tileId]))
  for(const r of environment.resources?.minerals??[])takeLocalLabor(labor.get(deposits.get(r.id)),'extraction',r.extracted)
  for(const r of environment.resources?.forests??[])takeLocalLabor(labor.get(r.id),'extraction',r.harvest)
 }
 const cropWorkers=new Map(world.prototypeToolEconomy?regions.map(r=>[r.id,farmLaborRequirement(r.input.area,state.scenario.settings.farmAreaPerWorkingAgeKm2)]):[]),miningWorkers=new Map()
 for(const r of environment.resources?.minerals??[]){const id=world.mineralDeposits.find(d=>d.id===r.id).tileId;miningWorkers.set(id,(miningWorkers.get(id)??0)+r.extracted)}
 const toolPlan=planToolEconomy(world,resourceNext,{labor,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy,cropWorkers,miningWorkers})
 // Re-cap existing industry against remaining labor after paid tool work.
 // No change to the legacy recipe order or limits in non-tool scenarios.
 let activeRecipes=recipes
 if(world.prototypeToolEconomy){
  const available=new Map([...labor].map(([id,l])=>[id,l.remaining]))
  activeRecipes=recipes.map(r=>{const id=recipeLocalTile(r),q=Math.min(available.get(id),Math.floor(r.laborLimit));available.set(id,available.get(id)-q);return {...r,laborLimit:q}})
 }
 const production=activeRecipes.length?industrialProductionProposal(toolPlan.next,activeRecipes):{operations:[],results:[],next:toolPlan.next}
 const ventureOutput=planVentureOutput(world,production.next,venturePlan)
 let preorderPlan={operations:[],orders:[],next:ventureOutput.next},merchantFacilityPlan={operations:[],next:ventureOutput.next},facilityPlan={operations:[],rows:new Map(),next:ventureOutput.next},commodity={operations:[],next:ventureOutput.next},household={operations:[],rows:new Map(),next:production.next}
 if(world.prototypeHouseholdEconomy){
  const byRecipe=new Map(recipes.map(r=>[r.id,r]))
  for(const r of production.results)takeLocalLabor(labor.get(recipeLocalTile(byRecipe.get(r.id))),'industry',r.batches)
  const external=new Map(world.tiles.map(t=>[t.id,{externalGoodsReceived:0,externalGoodsPaid:0,goodsProduced:0}]))
  const add=(id,k,n)=>{const row=external.get(id);row[k]=count(row[k]+n,k)}
  for(const x of exchanges){
   add(x.donor,'externalGoodsReceived',x.goods)
   add(x.recipient,'externalGoodsPaid',x.corridorTrade?x.buyerGoods:x.goods+(x.carrierFees??[]).reduce((n,f)=>n+f.goods,0))
   for(const f of x.carrierFees??[])add(f.tileId,'externalGoodsReceived',f.goods)
   if(x.retainedMerchantGoods)add(x.donor,'externalGoodsReceived',-x.retainedMerchantGoods)
   for(const f of x.corridorReceipts??[])add(f.tileId,'externalGoodsReceived',f.freightGoods+f.marginGoods)
  }
  for(const [id,m] of merchantOpeningRows)if(m.payment)external.get(id).merchantFoodPaid=m.payment
  for(const r of production.results)for(const output of byRecipe.get(r.id).outputs)if(output.id.startsWith('goods:'))add(output.id.slice(6),'goodsProduced',r.batches*output.perBatch)
  commodity=planCommodityMarket(world,ventureOutput.next,{labor,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy})
  preorderPlan=planToolPreorders(world,commodity.next,{toolPlan,labor,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy})
  merchantFacilityPlan=planMerchantFacilities(world,preorderPlan.next,{toolPlan,labor,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy,preorders:preorderPlan.orders})
  facilityPlan=planFacilityEconomy(world,merchantFacilityPlan.next,{toolPlan,labor,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy,merchantPlan:merchantFacilityPlan})
  household=planLocalHouseholdEconomy(world,facilityPlan.next,{labor,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy,external,quarterlyWork})
 }
 const financial=planPrototypeFinance(world,household.next,finance,socialPolicy.currencyEligible===true)
 const trade=trades.length?commodityTradeProposal(financial.next,trades):{operations:[],results:[],next:financial.next}
 const community=state.scenario?.kind==='provisional-fixed-earth-demo-v1'&&socialPolicy.majorEvents===true&&!finance.length&&!enterprises.length?planPrototypeCommunityEnterprises(world,trade.next,production.results,exchanges,emergence?.enterprise):{operations:[],requests:[],next:trade.next}
 const commodityBanks=state.scenario?.kind==='provisional-fixed-earth-demo-v1'&&socialPolicy.majorEvents===true&&!finance.length&&!enterprises.length?planPrototypeCommodityBanks(world,community.next,exchanges,emergence?.bank):{operations:[],next:community.next,changed:false}
 const investmentFood=new Map(proposal.proposals.map((p,i)=>[regions[i].id,{harvest:Math.floor(p.projection.produced),openingPopulation:p.next.population-regions[i].realized.births+regions[i].realized.deaths,unmet:Math.ceil(p.projection.demand)-p.consumption.consumed}]))
 const closingClassification=world.prototypeEntrepreneurStorage?advanceFoodClassification(world,before,[...climate.operations,...proposal.operations],commodityBanks.next):null
 const investment=planPrototypeInvestment(world,commodityBanks.next,{merchantOptions:merchantPolicy==='owned'?{classRows:classifiedFoodRows,dailyEnergy:regions[0].input.dailyEnergy,openingRows:merchantOpeningRows}:null,closingClassification,exchanges,foodEvidence:investmentFood,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy,publicRoadGains:quarterlyWork?.jobLots?.roadGains,transportDemand:openingBarter?.transportDemand,householdRows:household.rows,quarterly:quarterlyWork})
 const procurement=merchantPolicy==='owned'?planAnnualMerchantHarvest(world,commodityBanks.next,investment,closingClassification,household.rows,investmentFood,priceQuotes,classifiedFoodRows,regions[0].input.dailyEnergy,merchantOpeningRows):{operations:[],rows:new Map()}
 investment.operations.push(...procurement.operations)
 const workerSavings=planWorkerSavings(world,commodityBanks.next,{investment,opening:openingBarter,quarterly:quarterlyWork,household,food,priceQuotes,dailyEnergy:regions[0].input.dailyEnergy})
 const operations=[...climate.operations,...proposal.operations,...resources.operations,...toolPlan.operations,...production.operations,...ventureOutput.operations,...commodity.operations,...preorderPlan.operations,...merchantFacilityPlan.operations,...facilityPlan.operations,...household.operations,...financial.operations,...trade.operations,...community.operations,...commodityBanks.operations,...investment.operations,...workerSavings.operations]
 // All proposals have already validated every source and operation. For
 // large scenario journals omit only verified zero-quantity physical flows.
 // Retain every nonzero and financial operation and an annual transaction
 // even when all physical flows are zero. Small/legacy contracts unchanged.
 const zeroKinds=new Set(['recordBirths','recordDeaths','recordHarvest','discardFood','consumeFood','extractResource','movePopulation','dispatchFood','deliverFood','loseFoodInTransit','moveIndustrialStock'])
 const compact=active.size>512&&state.scenario?.kind==='provisional-fixed-earth-demo-v1'?operations.filter(op=>!(zeroKinds.has(op.kind)&&op.amount===0||op.kind==='industrialStockFlow'&&op.produced===0&&op.consumed===0&&op.discarded===0)):operations
 mark('resourceIndustryFinanceProposal')
 const result=ledger.commit('tile-agriculture:'+expectedYear,compact.length?compact:[operations[0]])
 if(result.duplicate)throw new RangeError('annual transaction already recorded')
 mark('atomicLedgerCommit')
 const nextWorld=state.scenario?.kind==='provisional-fixed-earth-demo-v1'?cloneScenarioWorld(world,{shareImmutableHistory}):structuredClone(world)
 mark('worldClone')
 nextWorld.year=nextYear
 for(const tile of nextWorld.tiles)if(closing.has(tile.id))tile.environment.fertility=closing.get(tile.id)
 // Record utilized surface for observation, only in newly configured scenarios.
 if(state.scenario?.settings?.farmAreaPolicy!==undefined){const areas=new Map(regions.map(r=>[r.id,r.input.area]));for(const tile of nextWorld.tiles)if(areas.has(tile.id))tile.environment.cultivatedKm2=areas.get(tile.id)}
 for(const tile of nextWorld.tiles)if(vitalEvidenceByTile.has(tile.id))tile.annualVitalEvidence=vitalEvidenceByTile.get(tile.id);else if(closing.has(tile.id)&&Object.hasOwn(tile,'annualVitalEvidence'))delete tile.annualVitalEvidence
 applyAnnualResources(nextWorld,resources.updates)
 applyAnnualTileDynamics(world,nextWorld,dynamics)
 // All ledger operations are finished. Reuse one isolated closing snapshot
 // for read-only consumers instead of cloning each physical map repeatedly.
 const finalSnapshot=ledger.snapshot(),finalCheckpoint=ledger.checkpoint()
 if(world.prototypeFoodClassification!==undefined)nextWorld.prototypeFoodClassification=advanceFoodClassification(world,before,compact,finalSnapshot)
 const tileProposals=proposal.proposals.map((p,i)=>({...p,id:regions[i].id}))
 // Last committed harvest, consumption, realized shipment and opening population
 // are the only inputs used for next year's forecast. It never creates stock.
 if(state.scenario?.settings?.foodCommercePolicy!==undefined){
  const amounts=new Map(),add=(id,k,n)=>{const r=amounts.get(id)??{imports:0,exports:0};r[k]=count(r[k]+n,k);amounts.set(id,r)}
  for(const x of exchanges){add(x.donor,'exports',x.food);add(x.recipient,'imports',x.food)}
  const evidence=new Map(tileProposals.map((p,i)=>{const r=regions[i],demand=Math.ceil(p.projection.demand),harvest=Math.floor(p.projection.produced),consumed=p.consumption.consumed;return [p.id,{year:nextYear,openingPopulation:p.next.population-r.realized.births+r.realized.deaths,harvest,demand,consumed,unmet:demand-consumed,discarded:count(r.realized.discarded+(climate.losses.get(p.id)??[]).reduce((a,b)=>a+b,0),'annual discarded'),...(amounts.get(p.id)??{imports:0,exports:0})}]}))
  for(const t of nextWorld.tiles)if(evidence.has(t.id)){
   t.annualFoodEvidence=evidence.get(t.id)
   if(world.prototypeFoodClimate)t.annualFoodClimateEvidence={year:nextYear,harvest:climateHarvest.get(t.id),openingSpoilage:climate.losses.get(t.id),fishingWorkers:fishingByTile.get(t.id),fishingKcal:regionById.get(t.id).input.supplementalProduction}
  }
 }
 updateAnnualPopulationGroups(world,nextWorld,before,finalSnapshot,requests,transfers,populationPlan)
 applyLocalHouseholdEvidence(nextWorld,household.rows)
 applyAnnualMerchantOpening(nextWorld,merchantOpeningRows)
 if(world.prototypeQuarterlyWork){applyQuarterlyWork(nextWorld,quarterlyWork);validateQuarterlyWork(nextWorld,finalSnapshot,state.scenario?.settings?.quarterlyWorkPolicy??'legacy')}
 applyToolEconomy(nextWorld,toolPlan)
 applyFacilityEconomy(nextWorld,facilityPlan)
 validateFacilityEconomy(nextWorld,finalSnapshot,state.scenario?.settings?.facilityEconomyPolicy??'legacy')
 validateToolEconomy(nextWorld,finalSnapshot,state.scenario?.settings?.toolEconomyPolicy??'legacy')
 applyCommodityMarket(nextWorld,commodity)
 applyToolPreorders(nextWorld,preorderPlan,toolPlan)
 validateToolPreorders(nextWorld,finalSnapshot,state.scenario?.settings?.toolPreorderPolicy??'legacy')
 applyMerchantFacilities(nextWorld,merchantFacilityPlan)
 validateMerchantFacilities(nextWorld,finalSnapshot,state.scenario?.settings?.merchantFacilityPolicy??'legacy')
 applyPublicFinance(nextWorld,publicPlan)
 applyWarehouseMarket(nextWorld,warehousePlan)
 validateWarehouseMarket(nextWorld,finalSnapshot)
 validateFoodClimate(nextWorld,state.scenario?.settings?.foodClassificationPolicy)
 applyMerchantVentures(nextWorld,venturePlan)
 validateMerchantVentures(nextWorld,finalSnapshot)
 validatePublicFinance(nextWorld,finalSnapshot)
 mark('physicalAndPopulationUpdate')
 commitRegionalPriceEvidence(nextWorld,priceQuotes,exchanges,recipes,production.results,finalSnapshot,investment.corridorRoadSpend,investment.corridorRoadAllocation)
 applyClassifiedFoodMarket(nextWorld,classifiedFoodRows)
 validateLocalHouseholdEconomy(nextWorld,finalSnapshot)
 validateCommodityMarket(nextWorld,finalSnapshot)
 applyPrototypeCarrierHistory(nextWorld,exchanges)
 applyAnnualSocialProfiles(world,nextWorld,tileProposals,socialPolicy,exchanges,investment.investment)
 mark('socialUpdate')
 if(socialPolicy.international===true){applyPrototypeInternational(nextWorld,exchanges,{warEffects:socialPolicy.warEffects===true});validatePrototypeRegions(nextWorld);validatePrototypePoliticalState(nextWorld)}
 mark('internationalAndPartition')
 if(socialPolicy.majorEvents===true){applyPrototypePartySupport(nextWorld);applyPrototypePartyTransitions(nextWorld)}
 if(state.scenario?.kind==='provisional-fixed-earth-demo-v1'&&socialPolicy.majorEvents===true){applyPrototypeEconomicTransitions(nextWorld,recipes,production.results,exchanges);const commodityEnabled=socialPolicy.currencyEligible===true||nextWorld.prototypeCommodityMoney===true;applyPrototypeCommodityMoney(nextWorld,exchanges,commodityEnabled);applyPrototypeCommoditySettlement(nextWorld,exchanges,commodityEnabled)}
 applyPrototypeFinance(nextWorld,financial)
 applyPrototypeCommodityBanks(nextWorld,commodityBanks)
 if(enterprises.length&&!nextWorld.entities)throw new RangeError('enterprise registry required')
 if(enterprises.length||community.requests.length||(nextWorld.entities?.firms??[]).some(f=>f.industryId)){const snapshot=finalSnapshot;applyPrototypeEnterprises(nextWorld,snapshot,[...enterprises,...community.requests]);validatePrototypeEnterprises(nextWorld,snapshot)}
 if(nextWorld.entities?.banks?.length||nextWorld.entities?.creditPairs?.length){const financialSnapshot=finalSnapshot;validatePrototypeFinance(nextWorld,financialSnapshot);updatePrototypeBankBalances(nextWorld,financialSnapshot)}
 mark('politicalEconomicAndFinanceEffects')
 applyPrototypeInvestment(nextWorld,investment)
 applyAnnualMerchantHarvest(nextWorld,procurement)
 validateTransportGrowth(nextWorld,state.scenario?.settings?.transportGrowthPolicy??'legacy')
 applyWorkerSavings(nextWorld,workerSavings);validateWorkerMarket(nextWorld,finalSnapshot,state.scenario?.settings?.workerMarketPolicy??'legacy');validateEntrepreneur(nextWorld,finalSnapshot,state.scenario?.settings?.entrepreneurPolicy??'legacy');validateEntrepreneurEquipment(nextWorld,state.scenario?.settings?.entrepreneurEquipmentPolicy??'legacy');validateEntrepreneurStorage(nextWorld,state.scenario?.settings?.entrepreneurStoragePolicy??'legacy',finalSnapshot)
 validateAnnualMerchantOpening(nextWorld,finalSnapshot,merchantPolicy)
 validateAnnualMerchantHarvest(nextWorld,finalSnapshot,merchantPolicy)
 applyMerchantInventoryAccounting(nextWorld,finalCheckpoint,merchantPolicy)
 validateJobLots(nextWorld,finalSnapshot,state.scenario?.settings?.jobLotPolicy??'legacy')
 if(world.prototypeScience)applyPrototypeScience(world,nextWorld,finalSnapshot.population)
 if(migration)recordPrototypeMigration(nextWorld,migration.operations)
 if(nextWorld.prototypeSettlementDevelopment)applyPrototypeSettlements(nextWorld,tileProposals,finalSnapshot.population)
 applyPrototypeAuthorityDecisions(nextWorld,socialPolicy.authorityDecisions??planPrototypeAuthorityDecisions(nextWorld))
 updatePrototypeCivilizationHistory(nextWorld)
 if(shareImmutableHistory&&state.scenario?.kind==='provisional-fixed-earth-demo-v1')sealScenarioChronicle(nextWorld)
 mark('investmentScienceSettlementHistory')
 const {world:oldWorld,ledgerCheckpoint:oldLedger,...metadata}=state
 const output={state:{...structuredClone(metadata),world:nextWorld,ledgerCheckpoint:finalCheckpoint},proposals:proposal.proposals,production:production.results,trades:trade.results}
 mark('closingCheckpoint');if(onProfile)onProfile(stages)
 if(onEmergence){
  let investmentGoods=0n
  for(const op of investment.operations)if(op.kind==='industrialStockFlow'&&op.source.startsWith('goods:'))investmentGoods+=BigInt(op.consumed)
  emergence.barter.goods={opening:observeFinishedGoods(world,before),afterProduction:observeFinishedGoods(world,production.next),beforeInvestment:observeFinishedGoods(world,commodityBanks.next),closing:observeFinishedGoods(nextWorld,finalSnapshot),investmentConsumed:investmentGoods.toString()}
  if(seasonal?.audit&&openingBarter?.goodsAuditStages){
   const stages=[{name:'climate-opening',operations:climate.operations}]
   let start=0
   for(const r of openingBarter.goodsAuditStages){stages.push({name:r.name,operations:openingBarter.operations.slice(start,r.end)});start=r.end}
   if(start!==openingBarter.operations.length)throw Error('unobserved opening operation')
   const harvestStart=authorized.length+regions.length,harvestEnd=harvestStart+seasonal.operations.length
   stages.push({name:'migration-and-harvest',operations:proposal.operations.slice(start,harvestStart)},{name:'harvest-private-commerce',operations:proposal.operations.slice(harvestStart,harvestEnd)},{name:'resident-consumption',operations:proposal.operations.slice(harvestEnd)})
   for(const [name,x] of [['resource-extraction',resources],...(world.prototypeToolEconomy?[['tool-industry',toolPlan]]:[]),['industry-production',production],['venture-output',ventureOutput],['commodity-market',commodity],...(world.prototypeToolPreorders?[['tool-preorder-advance',preorderPlan]]:[]),...(world.prototypeMerchantFacilities?[['merchant-facility-investment',merchantFacilityPlan]]:[]),...(world.prototypeFacilityEconomy?[['facility-construction',facilityPlan]]:[]),['household-circulation',household],['finance',financial],['other-commodity-trade',trade],['community-enterprise',community],['commodity-banks',commodityBanks],['investment',investment],...(world.prototypeWorkerMarket?[['worker-savings-deposit',workerSavings]]:[])])stages.push({name,operations:x.operations})
   emergence.purchasingPower=auditPurchasingPower(world,before,finalSnapshot,stages,seasonal.audit.selection)
  }
  onEmergence(summarizeEmergence(emergence,world,nextWorld,finalSnapshot,requests,exchanges))
 }
 return output
}

