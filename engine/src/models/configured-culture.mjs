import {sm17ParameterValues} from './sm17-parameters.mjs'
import {culturalCreationHazard,culturalAdoptionAfter} from './sm17.mjs'
import {historicalMemoryAfter,continuousConditionDuration} from './sm18.mjs'
import {fraction,nonnegative,finite} from './numeric.mjs'
// SM17 §§51, creation and transmission. Initial environment is an explicitly
// verified condition, not a permanent bonus of a civilization lineage.
export function configuredCulturalCreation(input,overrides={}){
 const p=sm17ParameterValues(overrides)
 if(typeof input.initialEligible!=='boolean'||typeof input.eligible!=='boolean')throw new RangeError('explicit eligibility required')
 const rate=culturalCreationHazard(nonnegative(input.base,'base')*p.creationMultiplier*(input.initialEligible?p.initialCivilizationMultiplier:1),input.inputs,input.exponents)
 return input.eligible?rate:0
}
export function configuredCulturalTransmission(input,overrides={}){
 const p=sm17ParameterValues(overrides)
 return culturalAdoptionAfter(input.current,input.sourceShares,input.rates.map(v=>finite(nonnegative(v,'rate')*p.transmissionMultiplier,'rate')),input.decay,input.years)
}
export function configuredCulturalFusionRate(input,overrides={}){
 if(typeof input.eligible!=='boolean')throw new RangeError('explicit eligibility required')
 const rate=finite(nonnegative(input.evaluatedRate,'rate')*sm17ParameterValues(overrides).fusionMultiplier,'rate')
 return input.eligible?rate:0
}
// Independent target adjustments; no new affiliation or ownership.
export function configuredCulturalAdjustment(input,overrides={}){
 const p=sm17ParameterValues(overrides),years=nonnegative(input.years,'years')
 const adjust=(x,h)=>fraction(x.current,'current')+(fraction(x.target,'target')-x.current)*(-Math.expm1(-Math.LN2*years/h))
 if(p.preferenceHalfLife<=0||p.authorityHalfLife<=0||p.ethnicMemoryHalfLife<=0)throw new RangeError('positive half life required')
 return {preference:adjust(input.preference,p.preferenceHalfLife),authority:adjust(input.authority,p.authorityHalfLife),ethnicMemory:historicalMemoryAfter(input.ethnicMemory.current,Math.LN2/p.ethnicMemoryHalfLife,input.ethnicMemory.reactivation,years)}
}
// Culture-only duration; caller supplies the independently evaluated condition.
export function configuredCulturalGoldenAge(input,overrides={}){
 const required=nonnegative(sm17ParameterValues(overrides).goldenAgeDuration,'required duration')
 if(required===0)throw new RangeError('positive duration required')
 const duration=continuousConditionDuration(input.previous,input.satisfied,input.years)
 return {duration,eligible:input.satisfied&&duration>=required}
}
