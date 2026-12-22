import {validateMerchantInventoryAccounting} from './prototype-merchant-inventory-accounting.mjs'
import {validateAnnualMerchantHarvest} from './prototype-merchant-annual-harvest.mjs'
import {validateAnnualMerchantOpening} from './prototype-merchant-annual-opening.mjs'
import {validateMerchantAccounts} from './prototype-merchant-checkpoint.mjs'
import {validateEntrepreneurStorage} from './prototype-entrepreneur-storage.mjs'
import {validateEntrepreneurEquipment} from './prototype-entrepreneur-equipment.mjs'
import {validateEntrepreneur} from './prototype-entrepreneur.mjs'
// Shared exact semantic validation; browser and disk checkpoint codecs use the same rules.
import {validateWorkerMarket} from './prototype-worker-market.mjs'
import {validateJobLots} from './prototype-job-lots.mjs'
import {validateQuarterlyWork} from './prototype-quarterly-work.mjs'
import {validateToolPreorders} from './prototype-tool-preorders.mjs'
import {validateMerchantFacilities} from './prototype-merchant-facilities.mjs'
import {validateFacilityEconomy} from './prototype-facility-economy.mjs'
import {validateToolEconomy} from './prototype-tool-economy.mjs'
import {validateProductiveLaborPolicy} from './prototype-productive-labor.mjs'
import {validateClassifiedFoodMarket} from './prototype-classified-food-market.mjs'
import {validateFoodClimate} from './prototype-food-climate.mjs'
import {validateFoodClassification} from './prototype-food-classification.mjs'
import {validateWarehouseMarket} from './prototype-warehouse-procurement.mjs'
import {validateMerchantVentures} from './prototype-merchant-ventures.mjs'
import {validatePublicFinance} from './prototype-public-finance.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {count,fraction} from '../engine/src/models/numeric.mjs'
import {validateAnnualResources} from './annual-resources.mjs'
import {validateAnnualPopulationGroups} from './annual-population-groups.mjs'
import {validateRegionalPriceEvidence} from './prototype-regional-prices.mjs'
import {validatePrototypeCarrierHistory} from './prototype-local-commerce.mjs'
import {validatePrototypeRegions} from './prototype-international.mjs'
import {validateCommodityMarket} from './prototype-commodity-market.mjs'
import {validateLocalHouseholdEconomy} from './prototype-household-economy.mjs'
import {validateTransportGrowth} from './prototype-transport-growth.mjs'
import {validatePrototypeInvestment} from './prototype-investment.mjs'
import {validatePrototypeCivilizationHistory} from './prototype-civilization-history.mjs'
import {validatePrototypeScience} from './prototype-science.mjs'
import {validatePrototypeSettlements} from './prototype-settlements.mjs'
import {validatePrototypePartySupport} from './prototype-party-support.mjs'
import {validatePrototypeEnterprises} from './prototype-enterprises.mjs'
import {validatePrototypeFinance} from './prototype-finance.mjs'
import {validateAnnualSocialProfiles} from './annual-social.mjs'
// The world and additional state fields use a lossless JSON subset.
// Ledger Map/BigInt fields use the existing exact ledger codec.
function jsonValue(v,ancestors=new Set()){
 if(v===null||typeof v==='boolean'||typeof v==='string')return
 if(typeof v==='number'&&Number.isFinite(v)&&!Object.is(v,-0))return
 if(typeof v!=='object'||ancestors.has(v))throw new TypeError('non-JSON state or cycle')
 ancestors.add(v)
 if(Array.isArray(v)){
  if(Reflect.ownKeys(v).length!==v.length+1)throw new TypeError('sparse or extended array')
  for(let i=0;i<v.length;i++){const d=Object.getOwnPropertyDescriptor(v,String(i));if(!d||!Object.hasOwn(d,'value'))throw new TypeError('invalid array entry');jsonValue(d.value,ancestors)}
 }else{
  if(Object.getPrototypeOf(v)!==Object.prototype)throw new TypeError('non-JSON state object')
  for(const k of Reflect.ownKeys(v)){const d=Object.getOwnPropertyDescriptor(v,k);if(typeof k!=='string'||!d.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('non-JSON state property');jsonValue(d.value,ancestors)}
 }
 ancestors.delete(v)
}
export function validateAnnualState(state){
 const {world,ledgerCheckpoint,...metadata}=state
 jsonValue({world,...metadata})
 count(world?.year,'world year')
 if(!Array.isArray(world.tiles)||!world.tiles.length)throw new RangeError('world tiles required')
 const ids=new Set()
 for(const t of world.tiles){if(typeof t.id!=='string'||!t.id||ids.has(t.id))throw new RangeError('invalid tile ID');ids.add(t.id);if(t.environment&&Object.hasOwn(t.environment,'fertility'))fraction(t.environment.fertility,'historical fertility');if(Object.hasOwn(t,'politicalFrontier'))fraction(t.politicalFrontier,'historical frontier');if(Object.hasOwn(t,'technologyAdoption')){if(!t.technologyAdoption||Array.isArray(t.technologyAdoption)||typeof t.technologyAdoption!=='object')throw new RangeError('invalid adoption state');for(const value of Object.values(t.technologyAdoption))fraction(value,'historical adoption')}}
 const ledger=ConservationLedger.restore(ledgerCheckpoint)
 const snap=ledger.snapshot()
 const merchantPolicy=state.scenario?.settings?.merchantInventoryPolicy??'legacy'
 if(merchantPolicy==='owned'&&!world.prototypeEntrepreneurStorage)throw RangeError('merchant inventory requires storage')
 const merchantStocks=validateMerchantAccounts(snap,[...ids],merchantPolicy)
 validateAnnualMerchantOpening(world,snap,merchantPolicy)
 validateAnnualMerchantHarvest(world,snap,merchantPolicy)
 validateMerchantInventoryAccounting(world,ledgerCheckpoint,merchantPolicy)
 const active=new Set([...snap.population.keys(),...[...snap.food.keys()].filter(id=>!merchantStocks.has(id))])
 validateFoodClassification(world,snap,state.scenario?.settings?.foodClassificationPolicy)
 validateFoodClimate(world,state.scenario?.settings?.foodClassificationPolicy)
 validateClassifiedFoodMarket(world,state.scenario?.settings?.foodMarketPolicy)
 const harvestCapacity=state.scenario?.settings?.harvestCapacityPolicy??'quota'
 if(!['quota','residual'].includes(harvestCapacity)||(harvestCapacity==='residual')!==(world.prototypeFlexibleHarvest===true)||world.prototypeFlexibleHarvest!==undefined&&world.prototypeFlexibleHarvest!==true||world.prototypeFlexibleHarvest&&!world.prototypeClassifiedFoodMarket?.seasonal)throw RangeError('harvest capacity policy mismatch')
 validateProductiveLaborPolicy(world,state.scenario?.settings?.productiveLaborPolicy??'legacy')
 validateToolEconomy(world,snap,state.scenario?.settings?.toolEconomyPolicy??'legacy')
 validateFacilityEconomy(world,snap,state.scenario?.settings?.facilityEconomyPolicy??'legacy')
 validateMerchantFacilities(world,snap,state.scenario?.settings?.merchantFacilityPolicy??'legacy')
 validateToolPreorders(world,snap,state.scenario?.settings?.toolPreorderPolicy??'legacy')
 if((state.scenario?.settings?.temporaryCargoPolicy==='crews')!==!!world.prototypeTemporaryCargo)throw RangeError('temporary cargo policy mismatch')
 validateQuarterlyWork(world,snap,state.scenario?.settings?.quarterlyWorkPolicy??'legacy')
 validateWorkerMarket(world,snap,state.scenario?.settings?.workerMarketPolicy??'legacy')
 validateEntrepreneur(world,snap,state.scenario?.settings?.entrepreneurPolicy??'legacy')
 validateEntrepreneurEquipment(world,state.scenario?.settings?.entrepreneurEquipmentPolicy??'legacy')
 validateEntrepreneurStorage(world,state.scenario?.settings?.entrepreneurStoragePolicy??'legacy',snap)
 validateJobLots(world,snap,state.scenario?.settings?.jobLotPolicy??'legacy')
 validateAnnualResources(world,snap)
 validateAnnualPopulationGroups(world,snap)
 validateAnnualSocialProfiles(world)
 validatePrototypeFinance(world,snap)
 validatePrototypeEnterprises(world,snap)
 validatePrototypePartySupport(world)
 validatePrototypeSettlements(world,snap.population)
 validatePrototypeScience(world)
 validatePrototypeCivilizationHistory(world)
 validatePrototypeInvestment(world)
 validateTransportGrowth(world,state.scenario?.settings?.transportGrowthPolicy??'legacy')
 validateLocalHouseholdEconomy(world,snap)
 validateCommodityMarket(world,snap)
 validatePublicFinance(world,snap)
 validateWarehouseMarket(world,snap)
 validateMerchantVentures(world,snap)
 validateRegionalPriceEvidence(world,snap)
 validatePrototypeCarrierHistory(world)
 validatePrototypeRegions(world)
 const tiles=new Map(world.tiles.map(t=>[t.id,t]))
 for(const id of active){if(!tiles.has(id)||!snap.population.has(id)||!snap.food.has(id))throw new RangeError('inconsistent tile ledger');fraction(tiles.get(id).environment?.fertility,'historical fertility')}
 let prior=null
 for(const [id] of ledgerCheckpoint.journal)if(id.startsWith('tile-agriculture:')){
  const suffix=id.slice('tile-agriculture:'.length),year=Number(suffix)
  if(!/^(0|[1-9][0-9]*)$/.test(suffix)||!Number.isSafeInteger(year)||year>=world.year||(prior!==null&&year!==prior+1))throw new RangeError('inconsistent annual journal')
  prior=year
 }
 if(prior!==null&&prior!==world.year-1)throw new RangeError('world year does not match annual journal')
 return {world,metadata,ledger}
}

