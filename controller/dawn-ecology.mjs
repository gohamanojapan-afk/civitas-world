// DC001–004 preliminary functional guilds, not calibrated historical species.
// Closed, human-free tiles; no migration, livestock, hunting or climate trend.
import {count,nonnegative,fraction} from '../engine/src/models/numeric.mjs'
import {shareResource,replenishBiomass,integerExpectation,populationAfterEcology} from '../engine/src/models/ecosystem.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
const clamp=x=>Math.max(0,Math.min(1,x))
const pools=['grass','browse','forbs']
export const guilds=Object.freeze([
 {id:'hare',type:'herbivore',foodKg:12,carcassKg:1.5,grass:.10,browse:.05,forbs:.85,minWater:.03,refugeDensity:.20,birth:.32,death:.11,stress:.40,seedShare:.25},
 {id:'gazelle',type:'herbivore',foodKg:90,carcassKg:15,grass:.35,browse:.60,forbs:.05,minWater:.08,refugeDensity:.05,birth:.12,death:.045,stress:.28,seedShare:.5},
 {id:'wild-bovid',type:'herbivore',foodKg:550,carcassKg:100,grass:.95,browse:.05,forbs:0,minWater:.45,refugeDensity:.01,birth:.065,death:.024,stress:.22,seedShare:.25},
 {id:'fox-type',type:'carnivore',territoryKm2:5,foodKg:18,minWater:.03,birth:.14,death:.065,stress:.40,prey:{hare:1,gazelle:.02,'wild-bovid':0}},
 {id:'lion-type',type:'carnivore',territoryKm2:30,foodKg:180,minWater:.25,birth:.065,death:.03,stress:.32,prey:{hare:.02,gazelle:1,'wild-bovid':.8}}
].map(g=>Object.freeze({...g,...(g.prey?{prey:Object.freeze(g.prey)}:{})})))
const herb=guilds.filter(g=>g.type==='herbivore'),carn=guilds.filter(g=>g.type==='carnivore')
export function deriveEcologyHabitat(tile,reference){
 const {climate,surfaceFractions:surface,landcover,hydrography}=reference
 const cover=landcover?.modernLandCoverFractions
 if(!climate||!cover||!hydrography||!surface||!Array.isArray(climate.monthlyPrecipitationMm)||climate.monthlyPrecipitationMm.length!==12)throw RangeError('missing reference habitat')
 const rain=nonnegative(climate.annualPrecipitationMm,'annual rain'),temp=climate.annualTemperatureC
 if(!Number.isFinite(temp))throw RangeError('missing temperature')
 const area=nonnegative(tile.areaKm2,'tile area')*fraction(surface.landFraction,'land fraction')
 const river=hydrography.riverIds.length>0,lake=hydrography.lakeIds.length>0
 const water=clamp(rain/240+(river?.65:0)+(lake?.2:0))
 const thermal=clamp(1-Math.abs(temp-22)/35)
 // No modern farms as wild plants. A capped hypothetical river corridor
 // substitutes for unavailable paleofloodplain data, independent of cropland.
 const corridor=river?.04:lake?.01:0
 const bare=fraction(cover.bare??0,'bare fraction'),grass=fraction(cover.grassland??0,'grass fraction'),shrubs=fraction(cover.shrubs??0,'shrub fraction'),trees=fraction(cover.trees??0,'tree fraction')
 const rainCover=bare*Math.min(.12,rain/2000)
 const grassArea=area*clamp(grass+.65*rainCover+.65*corridor),browseArea=area*clamp(shrubs+.25*trees+.35*rainCover+.35*corridor)
 const capacity={grass:grassArea*30000*water*thermal,browse:browseArea*20000*water*thermal,forbs:grassArea*10000*water*thermal}
 const quarterlyRain=Array.from({length:4},(_,q)=>climate.monthlyPrecipitationMm.slice(q*3,q*3+3).reduce((n,x)=>n+nonnegative(x,'monthly rain'),0))
 const moisture=quarterlyRain.map(x=>x+(river?25:lake?8:0)),total=moisture.reduce((a,b)=>a+b,0)
 // Non-zero seed-bank regrowth cap 55% of depleted stock per quarter.
 const regeneration=moisture.map(n=>total?Math.min(.55,.10+.9*n/total):0)
 return {id:tile.id,latitude:tile.lat,longitude:tile.lon,areaKm2:area,rainMm:rain,temperatureC:temp,river,lake,water,thermal,corridorFraction:corridor,grassAreaKm2:grassArea,browseAreaKm2:browseArea,capacity,regeneration,quarterlyRain,modernCover:{grass,shrubs,trees,bare}}
}
// Tolerance ramp above a minimum, not a second proportional penalty for
// every decrease in precipitation (plant productivity already depends on water).
const suitability=(h,g)=>clamp((h.water-g.minWater)/.12)*clamp(h.thermal*1.5)
export function initializeEcology(habitat,{seedScale=1}={}){
 nonnegative(seedScale,'seed scale')
 const plants=Object.fromEntries(pools.map(p=>[p,habitat.capacity[p]*.5]))
 const annualGrowth=habitat.regeneration.reduce((a,b)=>a+b,0),annualMax=pools.reduce((n,p)=>n+habitat.capacity[p]*annualGrowth,0)
 const animals={}
 for(const g of herb)animals[g.id]=count(Math.floor(seedScale*annualMax*g.seedShare*suitability(habitat,g)/(4*g.foodKg)),'initial herbivores')
 for(const g of carn){
  const preyMass=herb.reduce((n,h)=>n+animals[h.id]*h.carcassKg*g.prey[h.id],0)
  animals[g.id]=count(Math.floor(preyMass*.035*suitability(habitat,g)/g.foodKg),'initial carnivores')
 }
 return {quarter:0,plants,animals}
}
export function stepEcology(h,state,{seed=42}={}){
 const q=count(state.quarter,'quarter'),opening=state.animals,growth={},plantClosing={},intake={},kills={},carcass={},feeding={},rows={}
 for(const g of guilds)count(opening[g.id],'animal count')
 for(const p of pools){
  growth[p]=replenishBiomass(state.plants[p],h.capacity[p],h.regeneration[q%4])
  const available=state.plants[p]+growth[p],demand=herb.map(g=>opening[g.id]*g.foodKg*g[p])
  const eaten=shareResource(available,demand)
  for(const [i,g] of herb.entries())intake[g.id]=(intake[g.id]??0)+eaten[i]
  plantClosing[p]=Math.max(0,available-eaten.reduce((a,b)=>a+b,0))
 }
 // Each predator attempts to divide its diet among actually present prey.
 // Shared requests scale down against at most 16% of opening prey per quarter, reduced by low-density refuge.
 // Integer carcasses are drawn once and never counted twice by predators.
 const predDemand=new Map(carn.map(g=>{
  const w=herb.map(a=>opening[a.id]*a.carcassKg*g.prey[a.id]),total=w.reduce((a,b)=>a+b,0)
  return [g.id,w.map(x=>total?opening[g.id]*g.foodKg*x/total:0)]
 }))
 for(const [i,a] of herb.entries()){
  const request=carn.map(g=>predDemand.get(g.id)[i])
  const densityRefuge=opening[a.id]/Math.max(1,opening[a.id]+h.areaKm2*a.refugeDensity)
  const maxKills=Math.min(opening[a.id],integerExpectation(opening[a.id]*.16*densityRefuge,draw(seed,h.id,q,a.id,'encounter'))),wanted=request.reduce((n,x)=>n+x,0)
  kills[a.id]=Math.min(maxKills,integerExpectation(Math.min(maxKills,wanted/a.carcassKg),draw(seed,h.id,q,a.id,'kill')))
  const edible=kills[a.id]*a.carcassKg,eaten=shareResource(edible,request)
  carcass[a.id]={producedKg:edible,consumedKg:eaten.reduce((n,x)=>n+x,0)}
  for(const [j,g] of carn.entries())feeding[g.id]=(feeding[g.id]??0)+eaten[j]
 }
 const animals={}
 for(const g of guilds){
  const n=opening[g.id],predated=kills[g.id]??0,available=n-predated
  const consumed=g.type==='herbivore'?intake[g.id]:feeding[g.id]
  const fed=n?clamp(consumed/(n*g.foodKg)):0,fit=suitability(h,g)
  const naturalDeaths=integerExpectation(available*g.death,draw(seed,h.id,q,g.id,'natural'))
  const stressDeaths=integerExpectation((available-naturalDeaths)*g.stress*(1-fed*fit)**2,draw(seed,h.id,q,g.id,'stress'))
  const survivors=available-naturalDeaths-stressDeaths
  // Habitat fit scales resource-dependent reproduction; no spontaneous births
  // when no animals survive. Aggregate expected births, no sex/age registry.
  const territoryFactor=g.territoryKm2?clamp(1-survivors*g.territoryKm2/Math.max(1,h.areaKm2*fit)):1
  const births=survivors>=2?integerExpectation(survivors*g.birth*fed*fit*territoryFactor,draw(seed,h.id,q,g.id,'birth')):0
  animals[g.id]=populationAfterEcology({opening:n,births,naturalDeaths,stressDeaths,predated})
  rows[g.id]={opening:n,births,naturalDeaths,stressDeaths,predated,closing:animals[g.id],intakeKg:consumed,foodSatisfaction:fed,habitatFit:fit}
 }
 return {state:{quarter:q+1,plants:plantClosing,animals},evidence:{growth,plantConsumed:Object.fromEntries(pools.map(p=>[p,state.plants[p]+growth[p]-plantClosing[p]])),carcass,animals:rows}}
}
export function simulateEcology(h,{years=300,seed=42,seedScale=1}={}){
 count(years,'years');if(!years||years>10000)throw RangeError('ecology run duration')
 let state=initializeEcology(h,{seedScale})
 const history=[{year:0,...state}],totals=Object.fromEntries(guilds.map(g=>[g.id,{births:0,naturalDeaths:0,stressDeaths:0,predated:0}]))
 for(let y=1;y<=years;y++){
  for(let q=0;q<4;q++){
   const r=stepEcology(h,state,{seed});state=r.state
   for(const g of guilds)for(const k of Object.keys(totals[g.id]))totals[g.id][k]+=r.evidence.animals[g.id][k]
  }
  history.push({year:y,...state})
 }
 return {history,totals,final:state}
}
export function ecologyWindow(history,years=100){
 const w=history.slice(-years),result={}
 for(const g of guilds){
  const nums=w.map(x=>x.animals[g.id]),mean=nums.reduce((a,b)=>a+b,0)/nums.length
  const sd=Math.sqrt(nums.reduce((a,b)=>a+(b-mean)**2,0)/nums.length),half=Math.floor(nums.length/2)
  const earlier=nums.slice(0,half).reduce((a,b)=>a+b,0)/Math.max(1,half),later=nums.slice(half).reduce((a,b)=>a+b,0)/Math.max(1,nums.length-half)
  result[g.id]={mean,min:Math.min(...nums),max:Math.max(...nums),cv:mean?sd/mean:0,halfWindowChange:mean?(later-earlier)/mean:0,zeroYears:nums.filter(n=>!n).length}
 }
 return result
}
