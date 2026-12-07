import {sm09ParameterValues} from './sm09-parameters.mjs'
import {religionFormationHazard,faithStrengthAfter,faithAffiliationAfter,schismHazard,expectedAffiliations} from './sm09.mjs'
import {nonnegative,fraction,finite} from './numeric.mjs'
import {historicalMemoryAfter} from './sm18.mjs'
function eligibility(v){if(typeof v!=='boolean')throw new RangeError('explicit eligibility required');return v}
export function configuredReligionFormation(input,overrides={}){
 const p=sm09ParameterValues(overrides)
 if(typeof input.primordial!=='boolean')throw new RangeError('primordial status required')
 const base=nonnegative(input.base,'base')*(input.primordial?p.earlyFormationMultiplier:p.formationMultiplier)
 const hazard=religionFormationHazard(base,input.drivers,input.coefficients)
 return eligibility(input.eligible)?hazard:0
}
// SM09 §§10,28,44: transition is explicit, including nonaffiliation.
// No secularization flow is introduced from time or scientific progress.
export function configuredReligiousAffiliation(population,rows,overrides={}){
 const p=sm09ParameterValues(overrides)
 if(p.automaticSecularization!==0)throw new RangeError('automatic secularization forbidden')
 return expectedAffiliations(population,rows)
}
export function configuredFaithPropagation(input,overrides={}){
 const p=sm09ParameterValues(overrides)
 return faithAffiliationAfter(input.current,input.mission,input.trust,input.contact,input.compatibility,p.affiliationHalfLife,input.years,input.compatibilityScale,input.trustScale)
}
// SM09 §44: independent constant-target adjustments, no affiliation change.
export function configuredReligiousAdjustment(input,overrides={}){
 const p=sm09ParameterValues(overrides)
 const out={}
 for(const [key,halfLife] of Object.entries({faith:p.faithHalfLife,trust:p.trustHalfLife,relations:p.relationsHalfLife})){
  const v=input[key];out[key]=faithStrengthAfter(v.current,v.target,halfLife,input.years)
 }
 out.memory=historicalMemoryAfter(input.memory.current,Math.LN2/p.memoryHalfLife,input.memory.reactivation,input.years)
 return out
}
export function configuredReligiousSchism(input,overrides={}){
 const p=sm09ParameterValues(overrides)
 const rate=schismHazard(nonnegative(input.base,'base')*p.schismMultiplier,input.sensitivity,input.pressure,input.acceptance,input.trust,input.threshold)
 return eligibility(input.eligible)?rate:0
}
// No source fusion hazard equation: caller provides an evaluated eligible rate.
export function configuredReligiousFusion(input,overrides={}){
 const p=sm09ParameterValues(overrides),rate=finite(nonnegative(input.evaluatedRate,'evaluated rate')*p.fusionMultiplier,'fusion rate')
 return eligibility(input.eligible)?rate:0
}
// Source specifies preference, not a compulsory distribution or fixed count.
// Prevalence penalty is a provisional numerical interpretation, diagnostic only.
export function configuredReligiousDiversityUtility(input,overrides={}){
 const p=sm09ParameterValues(overrides)
 if(typeof input.primordial!=='boolean')throw new RangeError('primordial status required')
 return finite(finite(input.utility,'utility')-(input.primordial?p.earlyDiversityPreference:0)*fraction(input.prevalence,'prevalence'),'diversity utility')
}
