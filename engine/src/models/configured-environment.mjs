import {sm16ParameterValues} from './sm16-parameters.mjs'
import {soilFertilityAfter,forestBiomassRate,infrastructureRecovery} from './sm16.mjs'
import {annualFoodPopulationProjection} from './food-population-connection.mjs'
import {fraction} from './numeric.mjs'

// Source: SM-16 §§8, 11, 36, 50; C-008. Pure calculations only.
// SM-16 owns fertility. SM-04 supplies externally evaluated drivers, not writes.
export function configuredSoilFertility(input,overrides={}){
 const p=sm16ParameterValues(overrides)
 return soilFertilityAfter(input.current,p.soilRecovery,input.improvement,input.degradation,input.years)
}
export function configuredForestBiomassRate(input,overrides={}){
 const p=sm16ParameterValues(overrides)
 return forestBiomassRate(input.stock,input.capacity,p.forestRegeneration,input.harvest,input.damage,input.planting)
}
// Potential recovery, not a funded reconstruction or a ledger mutation.
export function configuredInfrastructureRecovery(input,overrides={}){
 const p=sm16ParameterValues(overrides)
 return infrastructureRecovery(input.current,p.infrastructureRecovery*fraction(input.domesticCapacity,'domestic capacity'),input.aidRate,input.years)
}
// Agriculture reads opening fertility; only SM-16 proposes closing fertility.
// A controller must commit the proposal once per period; this function does not commit it.
export function configuredAnnualSoilFoodProjection(foodInput,soilInput,overrides={}){
 if(Object.hasOwn(foodInput,'fertility'))throw new RangeError('fertility must originate from SM-16')
 if(soilInput.years!==1)throw new RangeError('annual soil period required')
 const projection=annualFoodPopulationProjection({...foodInput,fertility:soilInput.current},overrides.sm04??{})
 const nextFertility=configuredSoilFertility(soilInput,overrides.sm16??{})
 return {projection,nextFertility}
}
