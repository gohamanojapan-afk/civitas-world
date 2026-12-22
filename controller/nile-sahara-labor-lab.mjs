// NS003 Node-only reproducibility harness; not imported by browser lab.
import {labSettings as settings,syntheticGeography,labSnapshot as snapshot,annualEnergy,labCases,auditLabFoodYear} from './economics-lab.mjs'
import {initializeScenarioState,advanceScenarioState} from './prototype-core.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {validateAnnualState} from './annual-state-validation.mjs'
import {initializeFacilityEconomy} from './prototype-facility-economy.mjs'
import {toolId} from './prototype-tool-economy.mjs'
import {encodeAnnualCheckpoint,decodeAnnualCheckpoint} from './annual-checkpoint.mjs'
import {foodClasses} from './prototype-food-classification.mjs'
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const pair=(a,b)=>JSON.stringify([a,b].sort())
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
