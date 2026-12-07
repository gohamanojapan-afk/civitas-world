import {sm04ParameterValues} from './sm04-parameters.mjs'
import {farmProfit} from './sm04.mjs'
import {count,finite,nonnegative,fraction} from './numeric.mjs'
function wholePositive(value,name){count(value,name);if(!value)throw new RangeError(name+' must be positive');return value}
// SM04 §§33–34,52: annual forecast in a common real currency and price basis.
// Equal annual weighting is a provisional calculation convention, not a discount rate.
export function configuredFarmProfitExpectation(forecasts,overrides={}){
 const horizon=wholePositive(sm04ParameterValues(overrides).farmHorizon,'farm horizon')
 if(!Array.isArray(forecasts)||forecasts.length<horizon)return null
 const profits=forecasts.slice(0,horizon).map((f,i)=>{
  if(f.yearOffset!==i+1)throw new RangeError('forecast years must be consecutive')
  return farmProfit(f.price,f.quantity,f.input,f.wages,f.rent,f.tax,f.interest)
 })
 const total=finite(profits.reduce((a,b)=>a+b,0),'total expected profit')
 return {horizon,profits,total,annualMean:total/horizon}
}
// SM04 §§11,50,52. A comparable productivity index is supplied explicitly;
// no invented weighting of land/labor/stability/surplus/nonfarm dimensions.
// One rolling window, with a fixed opening baseline and consecutive annual observations.
// Eligibility is a numerical proposal only, never a LEGACY write or event.
export function configuredAgriculturalRevolution(history,criteria,overrides={}){
 const p=sm04ParameterValues(overrides)
 const window=wholePositive(p.revolutionWindow,'evaluation window')
 const persistence=wholePositive(p.productivityPersistence,'persistence')
 if(persistence>window)throw new RangeError('persistence exceeds evaluation window')
 if(!Array.isArray(history)||!criteria||typeof criteria.multiTechnologySupported!=='boolean'||typeof criteria.otherAxesSatisfied!=='boolean')throw new RangeError('explicit evidence required')
 for(let i=0;i<history.length;i++){
  const h=history[i];count(h.year,'year');if(i&&h.year!==history[i-1].year+1)throw new RangeError('nonconsecutive history')
  for(const k of ['productivity','yieldPerArea','outputPerWorker','nonFarmPopulation'])nonnegative(h[k],k)
  fraction(h.harvestStability,'stability');finite(h.foodSurplusRate,'surplus rate')
 }
 if(history.length<window+1)return {eligible:false,reason:'insufficient history',gain:null,persistentYears:0}
 const recent=history.slice(-(window+1)),base=recent[0],latest=recent.at(-1)
 if(base.productivity===0)return {eligible:false,reason:'zero baseline',gain:null,persistentYears:0}
 const gain=h=>finite(h.productivity/base.productivity-1,'gain')
 let consecutive=0
 for(let i=recent.length-1;i>=0&&gain(recent[i])>=p.revolutionGain;i--)consecutive++
 // N+1 annual samples delimit N full years.
 const persistentYears=Math.max(0,consecutive-1)
 return {eligible:gain(latest)>=p.revolutionGain&&persistentYears>=persistence&&criteria.multiTechnologySupported&&criteria.otherAxesSatisfied,gain:gain(latest),persistentYears,window,baselineYear:base.year,metrics:{opening:{...base},closing:{...latest}}}
}
