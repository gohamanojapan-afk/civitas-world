import {sm13ParameterValues} from './sm13-parameters.mjs'
import {sm10ParameterValues} from './sm10-parameters.mjs'
import {warFatigueAfter,recoveryCapacity,worldWarScale} from './sm13.mjs'
import {fraction,finite,nonnegative,count} from './numeric.mjs'
// SM13 §§22,59: scale fatigue accumulation, not recovery.
export function configuredWarFatigue(input,overrides={}){
 const p=sm13ParameterValues(overrides)
 return warFatigueAfter(input.current,nonnegative(input.accumulation,'accumulation')*p.fatigueMultiplier,input.recovery,input.years)
}
// §§14,31,59: estimates in a common real monetary unit, not ledger
// postings. Actual BigInt settlement remains an independently authorized flow.
export function configuredConflictCostEstimate(input,overrides={}){
 const p=sm13ParameterValues(overrides)
 if(!Array.isArray(input.occupationCosts)||input.occupationCosts.length!==4)throw new RangeError('four occupation cost categories required')
 const war=finite(nonnegative(input.warExpense,'expense')*p.fiscalBurdenMultiplier,'war expense')
 const occupation=finite(input.occupationCosts.reduce((s,x)=>s+nonnegative(x,'cost'),0)*p.occupationCostMultiplier,'occupation cost')
 return {war,occupation}
}
// §§9,51,59: no fixed source dynamic for loyalty or recovery; scale
// independently evaluated rates, not resources or automatic event selection.
export function configuredPostConflictRates(input,overrides={}){
 const p=sm13ParameterValues(overrides)
 const capacity=recoveryCapacity(input.resources,input.weights)
 return {capacity,recoveryRate:finite(nonnegative(input.recoveryRate,'rate')*capacity*p.recoveryMultiplier,'recovery rate'),loyaltyRate:finite(nonnegative(input.loyaltyRate,'rate')*p.loyaltyMultiplier,'loyalty rate')}
}
// §§41–43: abstract externally authorized intervention rate only.
export function configuredInterventionRate(input,overrides={}){
 if(typeof input.eligible!=='boolean')throw new RangeError('eligibility required')
 const rate=finite(nonnegative(input.evaluatedRate,'rate')*sm13ParameterValues(overrides).interventionMultiplier,'rate')
 return input.eligible?rate:0
}
// §44: source index, no automatic classification.
export function configuredWorldWarScale(input,overrides={}){
 const p=sm13ParameterValues(overrides)
 return worldWarScale(input.population,input.economy,input.geography,input.civilization,[p.warPopulationWeight,p.warEconomyWeight,p.warGeographyWeight,p.warCivilizationWeight])
}
// §55: SM10 owns the inherited fixed condition. Caller must supply the
// verified number of completed failed attempts of the same liberation effort.
export function configuredLiberationPolicyReference(failures,overrides={}){
 const p=sm13ParameterValues(overrides),owner=sm10ParameterValues().failedLiberations
 if(p.failedLiberations!==owner)throw new RangeError('inconsistent inherited rule')
 return count(failures,'failed attempts')>=owner
}
