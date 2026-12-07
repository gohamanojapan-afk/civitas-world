import {sm05ParameterValues} from './sm05-parameters.mjs'
import {urbanAgglomeration,urbanCongestion,productiveCapitalAfter,operatingProfit} from './sm05.mjs'
import {urbanTierAfter} from './urban-dynamics.mjs'
import {count,finite,fraction,nonnegative} from './numeric.mjs'
// SM05 §§6–7,67. Keep separate factors; no implicit multiplication into output.
export function configuredUrbanProductivityFactors(input,overrides={}){
 const p=sm05ParameterValues(overrides)
 return {agglomeration:urbanAgglomeration(input.population,input.referencePopulation,p.agglomeration),congestion:urbanCongestion(input.population,input.infrastructureCapacity,p.congestion)}
}
// SM05 §§28–30,67. Annual depreciation of opening capital; only completed
// investment enters the stock. This calculation does not authorize expenditure.
export function configuredAnnualCapital(input,overrides={}){
 const p=sm05ParameterValues(overrides)
 const depreciation=finite(nonnegative(input.capital,'opening capital')*fraction(p.annualDepreciation,'annual depreciation'),'depreciation')
 return {depreciation,capital:productiveCapitalAfter(input.capital,input.completedInvestment,depreciation)}
}
export function configuredUrbanTier(current,candidate,heldYears,overrides={}){
 const p=sm05ParameterValues(overrides)
 return urbanTierAfter(current,candidate,heldYears,p.urbanTierPersistence)
}
// SM05 §§28–30,67. Forecasts use common real currency; equal weighting
// is a provisional convention, not a decision rule or an NPV.
export function configuredEnterpriseProfitExpectation(forecasts,overrides={}){
 const p=sm05ParameterValues(overrides),horizon=count(p.investmentHorizon,'investment horizon')
 if(!horizon)throw new RangeError('positive horizon required')
 if(!Array.isArray(forecasts)||forecasts.length<horizon)return null
 const profits=forecasts.slice(0,horizon).map((f,i)=>{
  if(f.yearOffset!==i+1)throw new RangeError('nonconsecutive forecasts')
  const depreciation=finite(nonnegative(f.openingCapital,'opening capital')*fraction(p.annualDepreciation,'annual depreciation'),'depreciation')
  return operatingProfit(f.revenue,f.materials,f.wages,f.other,depreciation)
 })
 const total=finite(profits.reduce((s,v)=>s+v,0),'total profit')
 return {horizon,profits,total,annualMean:total/horizon}
}
