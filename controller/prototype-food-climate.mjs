// Phase 2: provisional geography-driven food production and storage policy.
// Annual precipitation is a moisture proxy, NOT measured relative humidity.
// The public climate/surface/hydro references are modern scenario inputs.
import {count,fraction,finite,nonnegative} from '../engine/src/models/numeric.mjs'
import {storedFoodRemaining} from '../engine/src/models/sm04.mjs'
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n))
export function foodClimateReference(q){
 // Geography JSON can contain -0; normalize the physically identical zero
 // before persisting in the checkpoint's lossless JSON subset.
 const temperatureC=finite(q.climate.annualTemperatureC,'food climate temperature')||0,precipitationMm=nonnegative(q.climate.annualPrecipitationMm,'food climate rainfall')||0
 const moisture=clamp(precipitationMm/1500)
 const waterFraction=clamp((q.surfaceFractions?.oceanFraction??0)+(q.surfaceFractions?.lakeFraction??0))
 const river=!!q.hydrography?.riverIds?.length
 const aquaticAccess=clamp(Math.max(river?.65:0,Math.sqrt(waterFraction)*2))
 return {temperatureC,precipitationMm,moisture,aquaticAccess,dryingSuitability:clamp((1-moisture)*clamp((temperatureC+5)/30))}
}
export function initializeFoodClimate(world,geography){
 world.prototypeFoodClimate={version:1,moistureProxy:'annual-precipitation'}
 for(const t of world.tiles)t.foodClimate=foodClimateReference(geography.runtime.tile(t.id))
}
export function validateFoodClimate(world,policy){
 const enabled=world.prototypeFoodClimate!==undefined
 if(policy!==undefined&&enabled!==(policy==='climate'))throw new RangeError('scenario food climate mismatch')
 if(!enabled)return
 if(world.prototypeFoodClimate.version!==1||world.prototypeFoodClimate.moistureProxy!=='annual-precipitation'||!world.prototypeFoodClassification||!world.prototypeHouseholdEconomy)throw new RangeError('invalid food climate policy')
 for(const t of world.tiles){
  const c=t.foodClimate;if(!c)throw new RangeError('food climate reference missing')
  finite(c.temperatureC,'food climate temperature');nonnegative(c.precipitationMm,'food climate rainfall')
  for(const k of ['moisture','aquaticAccess','dryingSuitability'])fraction(c[k],k)
  if(c.moisture!==clamp(c.precipitationMm/1500)||c.dryingSuitability!==clamp((1-c.moisture)*clamp((c.temperatureC+5)/30)))throw new RangeError('food climate proxy mismatch')
  const e=t.annualFoodClimateEvidence
  if(world.year>0&&!e)throw new RangeError('missing food climate evidence')
  if(e){if(e.year!==world.year||!Array.isArray(e.harvest)||e.harvest.length!==6||!Array.isArray(e.openingSpoilage)||e.openingSpoilage.length!==6)throw new RangeError('food climate evidence')
   for(const n of [...e.harvest,...e.openingSpoilage,e.fishingWorkers,e.fishingKcal])count(n,'food climate evidence')
   if(e.harvest.reduce((a,b)=>a+b,0)!==t.annualFoodEvidence?.harvest||e.openingSpoilage.reduce((a,b)=>a+b,0)>t.annualFoodEvidence?.discarded||e.fishingKcal>e.harvest[0]||e.fishingWorkers>(t.localEconomyEvidence?.farm??0))throw new RangeError('food climate evidence reconciliation')
  }
 }
}
// Base annual loss at a reference climate: A 85%, B 15%, C 3%.
// Temperature scales the hazard, moisture especially affects grain/preserved food.
// Premium status changes value but not physical preservation here.
export function climateFoodLossRates(c,storageFactor=1){
 nonnegative(storageFactor,'storage hazard factor')
 const tempFactor=2**((clamp(c.temperatureC,-35,50)-20)/15)
 const rates=[.85,.15,.03].map((base,i)=>{
  const moistureFactor=i===0?.85+.3*c.moisture:.35+1.3*c.moisture
  const hazard=-Math.log1p(-base)*tempFactor*moistureFactor*storageFactor
  return 1-storedFoodRemaining(1,hazard,1)
 })
 return rates.flatMap(r=>[r,r])
}
export function climateFoodLossLots(kcal,c,storageFactor=1){
 const rates=climateFoodLossRates(c,storageFactor)
 if(!Array.isArray(kcal)||kcal.length!==6)throw new RangeError('food loss lots')
 return kcal.map((n,i)=>Math.floor(count(n,'opening kcal')*rates[i]))
}
// Paid storage protects only actual grain, allocated standard then premium.
export function residentFoodLossLots(world,t,kcal){
 const protectedGrain=t.entrepreneurStorageEvidence?.protectedGrain??0
 if(!world.prototypeEntrepreneurStorage||!protectedGrain)return climateFoodLossLots(kcal,t.foodClimate)
 if(protectedGrain>kcal[2]+kcal[3])throw RangeError('warehouse protected grain exceeds stock')
 const covered=Array(6).fill(0);covered[2]=Math.min(kcal[2],protectedGrain);covered[3]=protectedGrain-covered[2]
 const ordinary=climateFoodLossLots(kcal.map((n,i)=>n-covered[i]),t.foodClimate),stored=climateFoodLossLots(covered,t.foodClimate,world.prototypeEntrepreneurStorage.storageFactor)
 return ordinary.map((n,i)=>n+stored[i])
}
export function merchantFoodLossLots(world,t,kcal){
 if(!world.prototypeEntrepreneurStorage||kcal.some((n,i)=>n&&i!==2&&i!==3))throw RangeError('invalid merchant grain storage')
 const e=t.entrepreneurStorageEvidence
 if(!e)return climateFoodLossLots(kcal,t.foodClimate,world.prototypeEntrepreneurStorage.storageFactor)
 const capacity=Math.max(0,e.capacity-e.protectedGrain),covered=Array(6).fill(0)
 covered[2]=Math.min(kcal[2],capacity);covered[3]=Math.min(kcal[3],capacity-covered[2])
 const normal=climateFoodLossLots(kcal.map((n,i)=>n-covered[i]),t.foodClimate)
 const protectedLoss=climateFoodLossLots(covered,t.foodClimate,world.prototypeEntrepreneurStorage.storageFactor)
 return normal.map((n,i)=>n+protectedLoss[i])
}
export function climateOpening(world,ledger){
 if(!world.prototypeFoodClimate)return {ledger,operations:[],losses:new Map(),merchantLosses:new Map()}
 const classified=new Map(world.prototypeFoodClassification.food.map(r=>[r.id,r.kcal])),food=new Map(ledger.food),operations=[],losses=new Map(),merchantLosses=new Map()
 for(const t of world.tiles){
  const lots=residentFoodLossLots(world,t,classified.get(t.id)??Array(6).fill(0)),amount=lots.reduce((a,b)=>a+b,0)
  losses.set(t.id,lots)
  if(amount){food.set(t.id,count(food.get(t.id)-amount,'post-spoilage food'));operations.push({kind:'discardFood',source:t.id,amount,foodLots:lots})}
 }
 // Merchant-owned grain is physically separate from resident stocks.
 // Charge its protected storage loss once, through the same annual proposal.
 for(const t of world.tiles){
  const id='merchant-food:'+t.id
  if(!food.has(id))continue
  const kcal=classified.get(id)??Array(6).fill(0)
  const lots=merchantFoodLossLots(world,t,kcal),amount=lots.reduce((a,b)=>a+b,0)
  merchantLosses.set(t.id,lots)
  if(amount){food.set(id,count(food.get(id)-amount,'merchant post-spoilage food'));operations.push({kind:'discardFood',source:id,amount,foodLots:lots})}
 }
 return {ledger:{...ledger,food},operations,losses,merchantLosses}
}
export function fishingWorkers(c,available){
 count(available,'available primary workers')
 return Math.min(available,Math.floor(available*.25*c.aquaticAccess),Math.floor(32*c.aquaticAccess))
}
export function fishingProduction(c,workers,laborFactor=1){
 return count(Math.floor(count(workers,'fishing workers')*3400000*c.aquaticAccess*fraction(laborFactor,'fishing labor factor')),'fish production')
}
export function climateHarvestLots(total,fishing,c){
 count(total,'harvest');count(fishing,'fish harvest')
 if(fishing>total)throw new RangeError('fish exceeds harvest')
 // Fresh crop/garden share of actual non-fish harvest; no new calories.
 const fresh=Math.floor((total-fishing)*(.05+.2*c.moisture))
 return [fishing+fresh,0,total-fishing-fresh,0,0,0]
}

