import {sm14ParameterValues} from './sm14-parameters.mjs'
import {sm10ParameterValues} from './sm10-parameters.mjs'
import {politicalFrontierAfter,domesticAdministrationBalance,restartProduction} from './sm14.mjs'
import {stateFormationProbability} from './sm07.mjs'
import {fraction,nonnegative,finite} from './numeric.mjs'
// SM14 §§3,57: existing exact integration; historical 1.3 is excluded.
export function configuredFrontierAfter(input,overrides={}){
 const p=sm14ParameterValues(overrides)
 return politicalFrontierAfter(input.current,input.governance,p.frontierRate,p.governanceRecoveryRate,input.years)
}
// §11: same logistic hazard shape, not the SM07 state-formation threshold.
export function configuredFrontierOrganization(input,overrides={}){
 const p=sm14ParameterValues(overrides)
 return stateFormationProbability(input.score,nonnegative(input.base,'base')*p.organizationMultiplier,input.sensitivity,input.threshold,input.years,input.eligible)
}
// §18: scale potential recovery before the independently supplied resource bottleneck.
// A provisional recovery-rate interpretation, not a stock or funding authorization.
export function configuredFrontierRecovery(input,overrides={}){
 const p=sm14ParameterValues(overrides)
 const potential=finite(nonnegative(input.recoveryPotential,'potential')*p.economicRecoveryMultiplier,'potential')
 return Math.min(nonnegative(input.maximum,'maximum'),restartProduction(potential,input.availability))
}
// No source formula for autonomy multiplier: scale a supplied development rate,
// never grant legal rights or write SM07's state.
export function configuredFrontierAutonomyRate(rate,overrides={}){
 return finite(nonnegative(rate,'development rate')*sm14ParameterValues(overrides).autonomyMultiplier,'rate')
}
export function configuredDomesticBurden(input,overrides={}){
 const p=sm14ParameterValues(overrides)
 return domesticAdministrationBalance(input.demands.map(v=>finite(nonnegative(v,'demand')*p.domesticBurdenMultiplier,'scaled demand')),input.available)
}
export function configuredFrontierLineages(ids,overrides={}){
 const p=sm14ParameterValues(overrides)
 if(p.originalLineages!==sm10ParameterValues().originalLineages||!Array.isArray(ids)||ids.length!==p.originalLineages||new Set(ids).size!==p.originalLineages||ids.some(x=>typeof x!=='string'||!x))throw new RangeError('six distinct original lineages required')
 return [...ids]
}
