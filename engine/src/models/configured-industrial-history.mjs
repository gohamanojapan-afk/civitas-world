import {sm05ParameterValues} from './sm05-parameters.mjs'
import {urbanLinkage} from './sm05.mjs'
import {urbanPopulationTier} from './urban-dynamics.mjs'
import {count,fraction,nonnegative,finite} from './numeric.mjs'
function positiveYears(n){count(n,'years');if(n===0)throw new RangeError('positive duration required');return n}
function annual(history){
 if(!Array.isArray(history))throw new RangeError('annual history required')
 history.forEach((h,i)=>{count(h.year,'year');if(i&&h.year!==history[i-1].year+1)throw new RangeError('nonconsecutive history')})
}
function duration(values,predicate){let n=0;for(let i=values.length-1;i>=0&&predicate(values[i]);i--)n++;return Math.max(0,n-1)}
// SM05 §2. Classification alone does not change a settlement tier.
export function configuredUrbanPopulationTier(population,overrides={}){
 const p=sm05ParameterValues(overrides)
 const thresholds=[p.villagePopulation,p.townPopulation,p.smallTownPopulation,p.smallCityPopulation,p.mediumCityPopulation,p.largeCityPopulation].map(v=>count(v,'threshold'))
 return urbanPopulationTier(population,thresholds)
}
// SM05 §§8,67. Five observed axes for a stable pair of city IDs;
// weights and minimum linkage are explicit local policy, not source constants.
export function configuredMetropolitanLink(history,policy,overrides={}){
 const requiredYears=positiveYears(sm05ParameterValues(overrides).metropolitanPersistence)
 annual(history)
 const {cityA,cityB,weights,minimum}=policy
 if(typeof cityA!=='string'||!cityA||typeof cityB!=='string'||!cityB||cityA===cityB)throw new RangeError('distinct cities required')
 fraction(minimum,'minimum linkage')
 // Validate weights even if no observations are available.
 urbanLinkage([0,0,0,0,0],weights)
 const scores=history.map(h=>{
  if(h.cityA!==cityA||h.cityB!==cityB)throw new RangeError('city pair changed')
  return {year:h.year,score:urbanLinkage(h.axes,weights)}
 })
 const persistentYears=duration(scores,h=>h.score>=minimum)
 return {cityA,cityB,score:scores.at(-1)?.score??null,persistentYears,requiredYears,eligible:persistentYears>=requiredYears}
}
// SM05 §§24,67. Compare five distinct axes against a rolling opening baseline.
// No numerical improvement thresholds are fixed by the source; caller supplies
// strictly positive absolute changes in each axis's own comparable units.
// Requiring all five throughout the persistence interval is a provisional
// conservative criterion; result is eligibility, not a LEGACY or event write.
const AXES=['laborProductivity','manufacturingCapacity','energyUse','technologyAdoption','structuralChange']
export function configuredIndustrialRevolution(history,minimumChanges,overrides={}){
 const p=sm05ParameterValues(overrides),window=positiveYears(p.industrialChangeWindow),requiredYears=positiveYears(p.productivityPersistence)
 if(requiredYears>window)throw new RangeError('persistence exceeds window')
 annual(history)
 for(const k of AXES){if(nonnegative(minimumChanges[k],k)===0)throw new RangeError('positive improvement required')}
 for(const h of history)for(const k of AXES)nonnegative(h[k],k)
 if(history.length<window+1)return {eligible:false,reason:'insufficient history',persistentYears:0}
 const recent=history.slice(-(window+1)),base=recent[0]
 const changes=h=>Object.fromEntries(AXES.map(k=>[k,finite(h[k]-base[k],k)]))
 const qualifies=h=>{const c=changes(h);return AXES.every(k=>c[k]>=minimumChanges[k])}
 const persistentYears=duration(recent,qualifies)
 return {eligible:persistentYears>=requiredYears,persistentYears,requiredYears,window,baselineYear:base.year,changes:changes(recent.at(-1))}
}
