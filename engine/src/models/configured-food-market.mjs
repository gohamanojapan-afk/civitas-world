import {sm04ParameterValues} from './sm04-parameters.mjs'
import {grainDemand} from './sm04.mjs'
// SM-04 §§32,52. Market demand is not a nutritional requirement.
export function configuredGrainDemand(input,overrides={}){
 const p=sm04ParameterValues(overrides)
 return grainDemand(input.baseDemand,input.price,input.basePrice,p.grainElasticity)
}
