import {waterSatisfaction} from './sm16.mjs'
import {agriculturalInputFactor,cropOutput,reserveTarget} from './sm04.mjs'
import {foodSupportedPopulation,populationPressure} from './sm03.mjs'
import {sm04ParameterValues} from './sm04-parameters.mjs'
import {nonnegative,finite} from './numeric.mjs'
// Pure proposal: one annual period, all food quantities in kcal; no stock writes.
// Water is applied once through the agricultural bottleneck, not again as suitability.
export function annualFoodPopulationProjection(input,overrides={}){
 const p=sm04ParameterValues(overrides)
 const water=waterSatisfaction(input.waterAvailable,input.waterDemand)
 const inputFactor=agriculturalInputFactor({...input.inputs,water})
 const crop=cropOutput({area:input.area,potentialYield:input.potentialYield,suitability:input.temperatureSuitability,fertility:input.fertility,inputFactor})
 const produced=input.supplementalProduction===undefined?crop:finite(crop+nonnegative(input.supplementalProduction,'supplemental food production'),'total production')
 const perPerson=finite(nonnegative(input.dailyEnergy??p.adultEnergy,'daily energy')*nonnegative(input.days,'days'),'period energy')
 const capacity=foodSupportedPopulation(produced,input.imports,input.exports,input.reserveRelease,input.loss,perPerson)
 const population=nonnegative(input.population,'population')
 const demand=finite(population*perPerson,'demand')
 return {water,inputFactor,produced,capacity,pressure:populationPressure(population,capacity),demand,reserveTarget:reserveTarget(demand,p.reserveMonths/12)}
}
