import {sm10ParameterValues} from './sm10-parameters.mjs'
import {abilityAfter,dynastyMemoryAfter,authorityAfter,successionCrisisHazard,originalCivilizationShares} from './sm10.mjs'
import {fraction,nonnegative,finite,count} from './numeric.mjs'
// SM10 §§5,67: normalized eight independent abilities; aging is external.
export function configuredPersonAbilities(input,overrides={}){
 const p=sm10ParameterValues(overrides)
 if(!Array.isArray(input.axes)||input.axes.length!==8)throw new RangeError('eight abilities required')
 return input.axes.map(a=>abilityAfter(a.current,a.education,a.experience,p.educationGrowth,p.experienceGrowth,a.lossRate,input.years))
}
export function configuredDynastyMemory(input,overrides={}){
 const p=sm10ParameterValues(overrides)
 return dynastyMemoryAfter(input.current,input.reactivation,input.reactivationRate,Math.LN2/p.dynastyMemoryHalfLife,input.years)
}
// SM10 §§39,47,67: reference rate with independently supplied gain/loss
// multipliers. No implicit rate for the sixth authority dimension.
export function configuredAuthorityAfter(input,overrides={}){
 const p=sm10ParameterValues(overrides)
 const rates={political:p.politicalAuthorityHalfLife,religious:p.religiousAuthorityHalfLife,academic:p.academicAuthorityHalfLife,economic:p.economicAuthorityHalfLife,historical:p.historicalAuthorityHalfLife}
 if(!Object.hasOwn(rates,input.kind))throw new RangeError('no configured half life for authority kind')
 const rate=Math.LN2/rates[input.kind]
 const loss=finite(nonnegative(input.lossMultiplier,'loss multiplier')+p.titleAbuseSensitivity*fraction(input.titleAbuse,'title abuse'),'loss multiplier')
 return authorityAfter(input.current,input.achievement,input.loss,rate*nonnegative(input.gainMultiplier,'gain multiplier'),rate*loss,input.years)
}
// No source hazard formula for restoration/recovery: scale supplied rate only.
export function configuredDynasticHazard(input,overrides={}){
 const p=sm10ParameterValues(overrides)
 if(typeof input.eligible!=='boolean')throw new RangeError('explicit eligibility required')
 let rate
 if(input.kind==='successionCrisis')rate=successionCrisisHazard(nonnegative(input.base,'base')*p.successionCrisisMultiplier,input.drivers,input.coefficients)
 else if(input.kind==='restoration'||input.kind==='authorityRecovery')rate=finite(nonnegative(input.evaluatedRate,'rate')*(input.kind==='restoration'?p.restorationMultiplier:p.authorityRecoveryMultiplier),'hazard')
 else throw new RangeError('invalid dynastic hazard kind')
 return input.eligible?rate:0
}
// Fixed DS-14 lineage count and failed-liberation policy requirement.
// Numerical engine returns diagnostics, not historical or political mutations.
export function configuredOriginalLineageAssessment(input,overrides={}){
 const p=sm10ParameterValues(overrides)
 if(!Array.isArray(input.lineageIds)||input.lineageIds.length!==p.originalLineages||new Set(input.lineageIds).size!==p.originalLineages||input.lineageIds.some(x=>typeof x!=='string'||!x))throw new RangeError('six unique historical lineage IDs required')
 return {shares:originalCivilizationShares(input.matrix),policyChangeRequired:count(input.failedLiberations,'failed liberations')>=p.failedLiberations}
}
