import {entrepreneurId} from './prototype-entrepreneur.mjs'
// Integrated 259: controlled fictional geographies using the same Civitas
// annual planner, physical ledger, demographic and food-market rules as the
// prototype. No external reference data and no injected annual food flows.
import {initializeScenarioState,advanceScenarioState} from './prototype-core.mjs'
import {annualFoodPopulationProjection} from '../engine/src/models/food-population-connection.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {validateAnnualState} from './annual-state-validation.mjs'
import {workerSavingsId} from './prototype-worker-market.mjs'
import {initializeFacilityEconomy} from './prototype-facility-economy.mjs'
import {toolId} from './prototype-tool-economy.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from './annual-checkpoint.mjs'
import {foodClasses} from './prototype-food-classification.mjs'

const base=Object.freeze({initialPopulation:100,initialAgeProfile:'distributed',waterSupplyPolicy:'rain-only',majorEvents:false,stateFormationReview:false,populationMobility:false,genesis:false,initialOre:0,annualExtraction:0,potentialYieldPerKm2:2e9,cultivatedFraction:.002,fertility:.5,farmAreaPerWorkingAgeKm2:.005,dailyEnergy:2200,foodStorageYears:2})
const annualEnergy=base.dailyEnergy*360
const settings=Object.freeze({...base,international:true,domesticTrade:true,communityTrade:true,regionalPricePolicy:'adaptive',informalTradePolicy:'adjacent',corridorTradePolicy:'relay',settlementGoodsScale:100,householdEconomyPolicy:'circulation',foodClassificationPolicy:'climate',foodMarketPolicy:'seasonal',productiveLaborPolicy:'conservative',productiveInvestment:true,commercePerWorkingAgeKcal:3400000,informalFrontierTrust:1,informalTransportRate:.04,corridorFreightRate:.025})
const tempSuit=t=>Math.max(.1,1-Math.abs(t-20)/60)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const pair=(a,b)=>JSON.stringify([a,b].sort())
export const labCases=Object.freeze({
 population:[{id:'A',name:'多雨農業地',rain:1500,temp:20},{id:'B',name:'半乾燥地',rain:500,temp:30},{id:'C',name:'砂漠',rain:0,temp:35}],
 cargo:[{id:'A',name:'余剰食料供給地',rain:1500,temp:20},{id:'B',name:'食料不足都市',rain:0,temp:25}],
 circulation:[{id:'farm',name:'農業地',rain:1500,temp:20},{id:'mine',name:'鉱山',rain:0,temp:30},{id:'workers',name:'労働者供給地',rain:0,temp:25},{id:'industry',name:'工業集落',rain:1200,temp:20}],
 worker:[{id:'A',name:'西の雇用都市',rain:1500,temp:20},{id:'B',name:'出稼ぎ集落',rain:0,temp:25},{id:'C',name:'東の雇用都市',rain:1500,temp:20}],
 trade:[{id:'A',name:'穀倉地帯',rain:1500,temp:20},{id:'B',name:'中継地 B',rain:0,temp:25},{id:'C',name:'中継地 C',rain:0,temp:25},{id:'D',name:'中継地 D',rain:0,temp:25},{id:'E',name:'食料不足地 E',rain:0,temp:25}]
})
function syntheticGeography(which){
 const cells=labCases[which],tiles=cells.map((c,i)=>({id:c.id,areaKm2:1000,lat:0,lon:i*.04,regionId:'lab',legalOwnerId:null,effectiveControllerId:null,neighbors:cells.filter((_,j)=>Math.abs(i-j)===1).map(x=>x.id)}))
 const climates=new Map(cells.map(c=>[c.id,{annualTemperatureC:c.temp,annualPrecipitationMm:c.rain}]))
 return {earth:{source:'economics-lab-v1:'+which,tiles,regions:[{id:'lab',tileIds:tiles.map(t=>t.id)}]},runtime:{tile:id=>({surfaceFractions:{landFraction:1},climate:climates.get(id)}),reference:{get:()=>null}},adapter:{agriculturalInput:(id,s,f)=>{const q=f(null,{climate:climates.get(id)});return {area:s.cultivatedKm2,fertility:s.fertility,potentialYield:q.potentialYieldPerKm2,temperatureSuitability:q.temperatureSuitability}}}}
}
function projection(cell,area,population){
 return annualFoodPopulationProjection({area,potentialYield:base.potentialYieldPerKm2,temperatureSuitability:tempSuit(cell.temp),fertility:base.fertility,waterDemand:Math.max(1,area*1000),waterAvailable:cell.rain*area,inputs:{labor:1,seed:1,energy:1,materials:1},imports:0,exports:0,reserveRelease:0,loss:0,days:360,dailyEnergy:base.dailyEnergy,population})
}
// First experimental allocation rule: rain-fed crops, no import credit.
// Full cultivable area yields a ceiling; a conservative worker share checks
// whether local farming can sustain a resident in the first place. Fixed
// 75% occupancy of that ceiling is a provisional safety margin, not history.
export function rainfedAllocation(total,cells=labCases.population){
 count(total,'initial population total')
 const capacities=cells.map(c=>{
  const perResident=projection(c,base.farmAreaPerWorkingAgeKm2*.55,1).produced
  const ceiling=projection(c,1000*base.cultivatedFraction,0).capacity
  return {id:c.id,perResident,capacity:perResident<annualEnergy?0:Math.floor(ceiling*.75)}
 })
 const cap=sum(capacities.map(x=>x.capacity))
 if(total>cap)throw RangeError('initial population exceeds provisional rain-fed capacity')
 const v=capacities.map(x=>({...x,ideal:cap?total*x.capacity/cap:0}))
 v.forEach(x=>x.population=Math.floor(x.ideal))
 let remaining=total-sum(v.map(x=>x.population))
 for(const x of [...v].sort((a,b)=>b.ideal-b.population-(a.ideal-a.population)||a.id.localeCompare(b.id)))if(remaining&&x.population<x.capacity){x.population++;remaining--}
 if(remaining)throw Error('initial allocation reconciliation')
 return v
}
function snapshot(s,emergence=null){
 const l=s.ledgerCheckpoint.state
 const rows=s.world.tiles.map(t=>{
  const f=t.annualFoodEvidence,r=t.regionalPriceEvidence,e=t.localEconomyEvidence
  const pop=l.population.get(t.id),stock=l.food.get(t.id)
  return {id:t.id,population:pop,openingPopulation:f?.openingPopulation??pop,demand:f?.demand??pop*annualEnergy,harvest:f?.harvest??null,consumed:f?.consumed??null,unmet:f?.unmet??null,imports:f?.imports??null,exports:f?.exports??null,discarded:f?.discarded??null,foodStock:stock,...(s.scenario.settings.merchantInventoryPolicy==='owned'?{merchantStock:l.food.get('merchant-food:'+t.id),merchantOpening:t.merchantOpeningEvidence??null,merchantHarvest:t.merchantHarvestEvidence??null,merchantAccounting:t.merchantInventoryAccounting??null}:{}),goods:(l.industrialInventory.get('goods:'+t.id)??0)/(s.world.prototypeGoodsScale??1),quote:r?.foodQuote??null,carrierGoods:((r?.corridorFreightGoods??0)+(r?.corridorMarginGoods??0))/(s.world.prototypeGoodsScale??1),corridorBought:r?.corridorFoodBought??0,corridorHandled:r?.corridorFoodHandled??0,transportWorkers:e?.transport??null,unassigned:e?.remaining??null,awayWorkers:t.quarterlyWorkEvidence?.workers??null,awayDays:t.quarterlyWorkEvidence?.awayDays??null,workerWages:t.quarterlyWorkEvidence?((t.quarterlyWorkEvidence.wagesReceived??0)+(t.quarterlyWorkEvidence.jobLotWages??0)+(t.quarterlyWorkEvidence.cargoWages??0)+(t.entrepreneurEquipmentEvidence?.wages??0)+(t.entrepreneurStorageEvidence?.wages??0))/(s.world.prototypeGoodsScale??1):null,workerSavings:l.industrialInventory.has(workerSavingsId(t.id))?l.industrialInventory.get(workerSavingsId(t.id))/(s.world.prototypeGoodsScale??1):null,workerSaved:t.workerSavingsEvidence?t.workerSavingsEvidence.deposited/(s.world.prototypeGoodsScale??1):null,entrepreneurCapital:l.industrialInventory.has(entrepreneurId(t.id))?l.industrialInventory.get(entrepreneurId(t.id))/(s.world.prototypeGoodsScale??1):null,entrepreneurEvidence:t.entrepreneurEvidence??null,merchantEquipment:t.entrepreneurEquipmentUnits??null,merchantEquipmentEvidence:t.entrepreneurEquipmentEvidence??null,merchantStorage:t.entrepreneurStorageUnits??null,merchantStorageEvidence:t.entrepreneurStorageEvidence??null,workerWithdrawn:t.workerSavingsEvidence?t.workerSavingsEvidence.withdrawn/(s.world.prototypeGoodsScale??1):null,transportEquipment:t.transportEquipmentUnits??null,transportBuilt:t.transportGrowthEvidence?.built??null,transportSpent:t.transportGrowthEvidence?t.transportGrowthEvidence.spent/(s.world.prototypeGoodsScale??1):null,transportUnserved:t.transportGrowthEvidence?.unserved??null}
 })
 return {year:s.world.year,population:sum(rows.map(x=>x.population)),harvest: s.world.year?sum(rows.map(x=>x.harvest)):null,unmet:s.world.year?sum(rows.map(x=>x.unmet)):null,imports:s.world.year?sum(rows.map(x=>x.imports)):null,foodStock:sum(rows.map(x=>x.foodStock+(x.merchantStock??0))),rows,harvestMarket:emergence?.harvestMarket??null,corridorTrace:emergence?.barter?.corridorTrace??null,wageOffers:s.world.quarterlyWageOffers??null,workContracts:s.world.quarterlyWorkContracts??null,cargoContracts:s.world.temporaryCargoContracts??null,cargoOffers:s.world.temporaryCargoOffers??null,purchasingPowerReconciled:emergence?.purchasingPower?.reconciled??null}
}
// Integrated 266: read the actual committed annual food journal, independently
// of trade estimates. These controlled seasonal runs place all harvests after
// opening commerce and before harvest-market commerce.
export function auditLabFoodYear(before,after,contracts=[],climateEvidence=new Map()){
 const rows=new Map([...before.state.food].map(([id,openingStock])=>[id,{id,openingStock,openingSpoilage:sum(climateEvidence.get(id)??[]),discarded:0,harvest:0,consumed:0,preHarvestImports:0,preHarvestExports:0,postHarvestImports:0,postHarvestExports:0,cargoImports:0,cargoExports:0,closingStock:after.state.food.get(id)}]))
 const entries=after.journal.slice(before.journal.length)
 if(entries.length!==1||!entries[0][0].startsWith('tile-agriculture:'))throw Error('expected one annual food journal')
 let harvested=false,transitLoss=0
 const add=(id,k,n)=>{const row=rows.get(id);if(!row)throw Error('unknown lab food tile');row[k]=count(row[k]+n,k)}
 for(const [kind,from,to,amount] of JSON.parse(entries[0][1])){
  if(kind==='recordHarvest'){harvested=true;add(from,'harvest',to)}
  if(kind==='consumeFood')add(from,'consumed',to)
  if(kind==='discardFood')add(from,'discarded',to)
  if(kind==='dispatchFood')add(from,harvested?'postHarvestExports':'preHarvestExports',amount)
  if(kind==='deliverFood')add(to,harvested?'postHarvestImports':'preHarvestImports',amount)
  if(kind==='loseFoodInTransit')transitLoss=count(transitLoss+to,'transit loss')
 }
 for(const c of contracts){add(c.origin,'cargoExports',c.food);add(c.buyer,'cargoImports',c.food)}
 for(const r of rows.values()){
  r.otherDiscarded=r.discarded-r.openingSpoilage
  r.ordinaryPreHarvestExports=r.preHarvestExports-r.cargoExports
  r.ordinaryPreHarvestImports=r.preHarvestImports-r.cargoImports
  r.balanceError=r.openingStock+r.harvest+r.preHarvestImports+r.postHarvestImports-r.preHarvestExports-r.postHarvestExports-r.consumed-r.discarded-r.closingStock
  if(r.balanceError||r.otherDiscarded<0||r.ordinaryPreHarvestExports<0||r.ordinaryPreHarvestImports<0)throw Error('lab tile food reconciliation: '+r.id)
 }
 const openingTransit=sum([...before.state.inTransit.values()]),closingTransit=sum([...after.state.inTransit.values()])
 const transitBalanceError=openingTransit+sum([...rows.values()].map(r=>r.preHarvestExports+r.postHarvestExports-r.preHarvestImports-r.postHarvestImports))-transitLoss-closingTransit
 if(transitBalanceError)throw Error('lab transit food reconciliation')
 return {rows:[...rows.values()],openingTransit,closingTransit,transitLoss,transitBalanceError}
}
function annualRun(state,geo,years,onFinalState){
 let s=state;const history=[snapshot(s)]
 for(let i=0;i<years;i++){
  const previous=s.ledgerCheckpoint
  let emergence=null;s=advanceScenarioState(s,geo,1,{onEmergence:x=>emergence=x})
  const a=history.at(-1),b=snapshot(s,emergence)
  const rowSum=k=>sum(b.rows.map(t=>t[k]))
  b.foodBalanceError=a.foodStock+rowSum('harvest')-rowSum('consumed')-rowSum('discarded')-sum(b.rows.map(t=>t.merchantOpening?.spoilage??0))-b.foodStock
  b.tradeBalanceError=rowSum('imports')-rowSum('exports')
  if(b.foodBalanceError||b.tradeBalanceError||s.world.prototypeHouseholdEconomy&&b.purchasingPowerReconciled!==true)throw Error('experiment conservation or purchasing power mismatch')
  if(s.world.prototypeClassifiedFoodMarket?.seasonal&&geo.earth.source==='economics-lab-v1:cargo')b.foodAudit=auditLabFoodYear(previous,s.ledgerCheckpoint,b.cargoContracts??[],new Map(s.world.tiles.flatMap(t=>[[t.id,t.annualFoodClimateEvidence?.openingSpoilage??[]],...((t.merchantOpeningEvidence)?[['merchant-food:'+t.id,[t.merchantOpeningEvidence.spoilage]]]:[])])))
  history.push(b)
 }
 // Ensure the same portable checkpoint validator used by the game accepts
 // the experiment, including the zero-population tile and all market evidence.
 const restored=structuredClone(s)
 validateAnnualState(restored)
 if(restored.world.year!==s.world.year)throw Error('experiment checkpoint replay')
 onFinalState?.(restored)
 return {history,state:s}
}
export function runPopulationExperiment({seed=42,years=5,onFinalState}={}){
 count(years,'experiment years');if(!years||years>20)throw RangeError('experiment years 1–20')
 const geo=syntheticGeography('population'),cells=labCases.population,allocation=rainfedAllocation(300,cells)
 const runs=[['uniform',new Map(cells.map(c=>[c.id,100]))],['rainfed',new Map(allocation.map(x=>[x.id,x.population]))]].map(([id,population])=>{
  const start=initializeScenarioState(geo,{...base,seed,activeTiles:3},{initialPopulationByTile:population})
  const {history}=annualRun(start,geo,years,onFinalState)
  return {id,history}
 })
 return {experiment:'population',seed,years,allocation,runs,cells}
}
// Trade experiment below uses controlled opening stock/funds ONLY; no
// additional subsidies in annual advances. Same settlement/market algorithms.
export function runTradeExperiment({seed=42,years=5,onFinalState,trace=true}={}){
 count(years,'experiment years');if(!years||years>20)throw RangeError('experiment years 1–20')
 const geo=syntheticGeography('trade'),cells=labCases.trade,ids=cells.map(c=>c.id)
 const create=(id)=>{
  const start=initializeScenarioState(geo,{...settings,seed,activeTiles:5,corridorTradePolicy:id==='adjacent'?'legacy':'relay'})
  const snap=structuredClone(start.ledgerCheckpoint.state)
  // All arms have the same finite food. B/C/D have local opening subsistence
  // for one year; A has surplus, E has no food. Only the no-budget arm removes
  // E's purchasing power. Stock is all standard grain. The adjacent-only
  // control also disables the corridor-specific food-first investment rule;
  // the blocked arm is the matched relay-policy comparison.
  for(const tile of ids){
   snap.food.set(tile,tile==='A'?annualEnergy*650:tile==='E'?0:annualEnergy*110)
   snap.industrialInventory.set('goods:'+tile,tile==='E'?(id==='unfunded'?0:50000):0)
  }
  start.world.prototypeFoodClassification.food=ids.filter(id=>snap.food.get(id)>0).map(id=>({id,kcal:foodClasses.map((_,i)=>i===2?snap.food.get(id):0)}))
  start.world.prototypeTransportLinks=ids.slice(1).map((b,i)=>({id:pair(ids[i],b),a:ids[i],b,distanceKm:4.4478,capacity:id==='blocked'&&b==='D'?0:120000000}))
  start.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
  if(trace&&id!=='adjacent')start.scenario.corridorTracePaths=[ids]
  return start
 }
 const runs=['adjacent','relay','blocked','unfunded'].map(id=>({id,history:annualRun(create(id),geo,years,onFinalState).history}))
 return {experiment:'trade',seed,years,cells,runs}
}

// Matched growth experiment. A fixed hard physical ceiling remains. Larger
// *initial* stocks and a funded final buyer isolate reinvestment opportunity;
// no fresh funds or food are injected during the experiment.
export function runTransportGrowthExperiment({seed=42,years=5,onFinalState,relayStock=150,buyerGoods=1500,linkCapacity=80000000,relayPopulation=50,originPopulation=200,terminalPopulation=150,handling=6800000}={}){
 count(years,'experiment years');if(!years||years>20)throw RangeError('experiment years 1–20')
 const geo=syntheticGeography('trade'),cells=labCases.trade,ids=cells.map(c=>c.id)
 const create=id=>{
  const start=initializeScenarioState(geo,{...settings,seed,activeTiles:5,commercePerWorkingAgeKcal:handling,transportGrowthPolicy:id==='growth'?'endogenous':'legacy'},{initialPopulationByTile:new Map(ids.map(id=>[id,id==='A'?originPopulation:id==='E'?terminalPopulation:relayPopulation]))})
  const snap=structuredClone(start.ledgerCheckpoint.state)
  for(const tile of ids){
   snap.food.set(tile,annualEnergy*(tile==='A'?650:tile==='E'?0:relayStock))
   snap.industrialInventory.set('goods:'+tile,tile==='E'?buyerGoods*100:0)
  }
  start.world.prototypeFoodClassification.food=ids.filter(id=>snap.food.get(id)>0).map(id=>({id,kcal:foodClasses.map((_,i)=>i===2?snap.food.get(id):0)}))
  start.world.prototypeTransportLinks=ids.slice(1).map((b,i)=>({id:pair(ids[i],b),a:ids[i],b,distanceKm:4.4478,capacity:linkCapacity}))
  start.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
  start.scenario.corridorTracePaths=[ids]
  return start
 }
 const runs=['fixed','growth'].map(id=>({id,history:annualRun(create(id),geo,years,onFinalState).history}))
 return {experiment:'growth',seed,years,cells,runs,relayStock,buyerGoods,linkCapacity,relayPopulation,originPopulation,terminalPopulation,handling}
}

// Controlled labor-market experiment: two funded employers beside a nonfarm
// settlement, no injected annual wages or subsidies. Same initial stocks and
// employment settings; the competitive arm additionally protects savings.
export function runWorkerMarketExperiment({seed=42,years=5,onFinalState,originPopulation=20,originStock=60,wageRate=.1,serviceDemand=12}={}){
 count(years,'experiment years');if(!years||years>20)throw RangeError('experiment years 1–20')
 const geo=syntheticGeography('worker'),cells=labCases.worker,ids=cells.map(c=>c.id)
 const create=id=>{
  const start=initializeScenarioState(geo,{...settings,seed,activeTiles:3,initialAgeProfile:'founders20',quarterlyWorkPolicy:'quarterly',workerMarketPolicy:id==='competitive'?'competitive':id==='open-flat'?'open-flat':'legacy',householdServiceGoodsPerDay:wageRate,householdServiceDaysPerResident:serviceDemand},{initialPopulationByTile:new Map([['A',150],['B',originPopulation],['C',250]])})
  const snap=structuredClone(start.ledgerCheckpoint.state)
  for(const tile of ids){snap.food.set(tile,annualEnergy*(tile==='B'?originStock:tile==='A'?150:250));snap.industrialInventory.set('goods:'+tile,tile==='B'?0:100000)}
  start.world.prototypeFoodClassification.food=ids.filter(id=>snap.food.get(id)>0).map(id=>({id,kcal:foodClasses.map((_,i)=>i===2?snap.food.get(id):0)}))
  start.world.prototypeTransportLinks=ids.slice(1).map((b,i)=>({id:pair(ids[i],b),a:ids[i],b,distanceKm:4.4478,capacity:120000000}))
  start.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
  return start
 }
 const runs=['flat','open-flat','competitive'].map(id=>({id,history:annualRun(create(id),geo,years,onFinalState).history}))
 return {experiment:'workers',seed,years,cells,runs,originPopulation,originStock,wageRate,serviceDemand}
}

// Matched experiment: no injected annual funds, food, or workers.
export function runTemporaryCargoExperiment({seed=42,years=5,onFinalState,handling=6800000,wageRate=.01,originPopulation=100,buyerPopulation=180,buyerGoods=2000,linkCapacity=120000000,entrepreneur=false,merchantEquipment=false,flexHarvest=false,merchantStorage=false,merchantInventory=false,initialStock=400}={}){
 count(years,'experiment years');if(!years||years>20)throw RangeError('experiment years 1–20')
 const geo=syntheticGeography('cargo'),cells=labCases.cargo
 const create=id=>{
  const start=initializeScenarioState(geo,{...settings,seed,activeTiles:2,initialAgeProfile:'founders20',quarterlyWorkPolicy:'quarterly',workerMarketPolicy:'competitive',temporaryCargoPolicy:id==='standard'?'legacy':'crews',entrepreneurPolicy:['entrepreneur','merchant-equipment','flex-harvest','merchant-storage','merchant-owned'].includes(id)?'worker-owned':'legacy',entrepreneurEquipmentPolicy:['merchant-equipment','flex-harvest','merchant-storage','merchant-owned'].includes(id)?'transport':'legacy',entrepreneurStoragePolicy:['merchant-storage','merchant-owned'].includes(id)?'lease':'legacy',merchantInventoryPolicy:id==='merchant-owned'?'owned':'legacy',harvestCapacityPolicy:['flex-harvest','merchant-storage','merchant-owned'].includes(id)?'residual':'quota',commercePerWorkingAgeKcal:handling,householdServiceGoodsPerDay:wageRate,householdServiceDaysPerResident:0},{initialPopulationByTile:new Map([['A',originPopulation],['B',buyerPopulation]])})
  const snap=structuredClone(start.ledgerCheckpoint.state)
  snap.food.set('A',annualEnergy*initialStock);snap.food.set('B',0)
  snap.industrialInventory.set('goods:A',0);snap.industrialInventory.set('goods:B',buyerGoods*100)
  start.world.prototypeFoodClassification.food=[{id:'A',kcal:foodClasses.map((_,i)=>i===2?snap.food.get('A'):0)}]
  start.world.prototypeTransportLinks=[{id:pair('A','B'),a:'A',b:'B',distanceKm:4.4478,capacity:linkCapacity}]
  start.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
  return start
 }
 return {experiment:merchantInventory?'merchant-inventory':merchantStorage?'merchant-storage':flexHarvest?'harvest-capacity':merchantEquipment?'merchant-equipment':entrepreneur?'entrepreneur':'cargo',seed,years,cells,initialStock,originPopulation,buyerPopulation,buyerGoods,wageRate,linkCapacity,runs:(merchantInventory?['merchant-storage','merchant-owned']:merchantStorage?['flex-harvest','merchant-storage']:flexHarvest?['merchant-equipment','flex-harvest']:merchantEquipment?['entrepreneur','merchant-equipment']:entrepreneur?['crews','entrepreneur']:['standard','crews']).map(id=>({id,history:annualRun(create(id),geo,years,onFinalState).history}))}
}

export const runEntrepreneurExperiment=options=>runTemporaryCargoExperiment({...options,entrepreneur:true})

export const runMerchantEquipmentExperiment=options=>runTemporaryCargoExperiment({originPopulation:200,buyerPopulation:300,initialStock:800,linkCapacity:180000000,...options,merchantEquipment:true})


export const runHarvestCapacityExperiment=options=>runMerchantEquipmentExperiment({...options,flexHarvest:true})

export const runMerchantStorageExperiment=options=>runMerchantEquipmentExperiment({...options,flexHarvest:true,merchantStorage:true})
export const runMerchantInventoryExperiment=options=>runMerchantStorageExperiment({...options,merchantInventory:true})

// NS003: four fictional tiles, same opening physical stocks in each arm.
// Only existing hiring switches differ. No funded seasonal farm/mine
// contracts, travel subsistence or separate ore freight implied by this fixture.
export function createLaborCirculationFixture({seed=42,hiring=true}={}){
 const geo=syntheticGeography('circulation'),ids=labCases.circulation.map(c=>c.id)
 const population=[150,30,20,250],foodResidents=[400,60,60,300],capital=[100000,0,0,100000]
 const state=initializeScenarioState(geo,{...settings,seed,activeTiles:4,initialAgeProfile:'founders20',initialOre:100,annualExtraction:4,commodityMarketPolicy:'contracts',publicFinancePolicy:'governors',toolEconomyPolicy:'durable',facilityEconomyPolicy:'expandable',quarterlyWorkPolicy:hiring?'quarterly':'legacy',workerMarketPolicy:hiring?'competitive':'legacy',jobLotPolicy:hiring?'market':'legacy',householdServiceGoodsPerDay:.01,householdServiceDaysPerResident:12},{initialPopulationByTile:new Map(ids.map((id,i)=>[id,population[i]]))})
 state.world.mineralDeposits[0].tileId='mine'
 initializeFacilityEconomy(state.world,4)
 const snap=structuredClone(state.ledgerCheckpoint.state)
 for(let i=0;i<ids.length;i++){
  const id=ids[i]
  snap.food.set(id,annualEnergy*foodResidents[i])
  snap.industrialInventory.set('goods:'+id,capital[i])
 }
 snap.industrialInventory.set(toolId('mine'),4)
 snap.industrialInventory.set('merchant-capital:industry',50000)
 for(const p of ['wool','dye'])snap.industrialInventory.set('trade-product:'+p+':industry',50)
 state.world.prototypeFoodClassification.food=ids.map(id=>({id,kcal:foodClasses.map((_,i)=>i===2?snap.food.get(id):0)}))
 state.world.prototypeTransportLinks=ids.slice(1).map((b,i)=>({id:pair(ids[i],b),a:ids[i],b,distanceKm:4.4478,capacity:120000000}))
 state.ledgerCheckpoint=new ConservationLedger(snap).checkpoint()
 validateAnnualState(state)
 return {geo,state}
}
export function runLaborCirculationBaseline({seed=42,years=5}={}){
 count(years,'experiment years');if(!years||years>20)throw RangeError('experiment years 1–20')
 const runs=[false,true].map(hiring=>{
  const {geo,state}=createLaborCirculationFixture({seed,hiring})
  let s=state
  const history=[snapshot(s)]
  for(let y=1;y<=years;y++){
   const previous=s.ledgerCheckpoint
   let emergence
   s=advanceScenarioState(s,geo,1,{onEmergence:x=>emergence=x})
   const b=snapshot(s,emergence),a=history.at(-1)
   b.foodBalanceError=a.foodStock+sum(b.rows.map(r=>r.harvest-r.consumed-r.discarded))-b.foodStock
   b.tradeBalanceError=sum(b.rows.map(r=>r.imports-r.exports))
   if(b.foodBalanceError||b.tradeBalanceError||!b.purchasingPowerReconciled)throw Error('circulation baseline conservation')
   b.foodAudit=auditLabFoodYear(previous,s.ledgerCheckpoint,[],new Map(s.world.tiles.map(t=>[t.id,t.annualFoodClimateEvidence?.openingSpoilage??[]])))
   b.jobs=s.world.jobLotContracts??[]
   b.sectors=s.world.tiles.map(t=>({id:t.id,labor:t.localEconomyEvidence,tools:t.toolEconomyEvidence,facility:t.facilityEvidence}))
   validateAnnualState(s)
   s=decodeAnnualCheckpoint(encodeAnnualCheckpoint(s))
   history.push(b)
  }
  return {id:hiring?'existing-quarterly':'no-quarterly',history}
 })
 return {schema:'civitas-four-region-baseline-v1',seed,years,cells:labCases.circulation,runs}
}
