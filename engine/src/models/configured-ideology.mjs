import {sm08ParameterValues} from './sm08-parameters.mjs'
import {ideologicalAffinity,ideologySupportAfter,classConsciousnessAfter,factionIntegrationAfter,posthumousInfluence,ideologyBirthHazard,revolutionHazard} from './sm08.mjs'
import {fraction,nonnegative,finite} from './numeric.mjs'
// SM08 §§7,38: twelve-dimensional affinity is not political friendship.
export function configuredIdeologicalAffinity(first,second,weights,overrides={}){
 if([first,second,weights].some(v=>!Array.isArray(v)||v.length!==12))throw new RangeError('twelve axes required')
 for(const v of [...first,...second])fraction(v/100,'axis')
 weights.forEach(w=>fraction(w,'weight'))
 if(Math.abs(weights.reduce((s,w)=>s+w,0)-1)>1e-12)throw new RangeError('weights must sum to one')
 return ideologicalAffinity(first,second,weights,sm08ParameterValues(overrides).affinityDistance)
}
// SM08 §§9,38: caller supplies only accessible choices, including unaffiliated.
export function configuredPoliticalSupport(input,overrides={}){
 const p=sm08ParameterValues(overrides)
 const halfLife={ideology:p.supportHalfLife,party:p.partyHalfLife,generation:p.generationHalfLife}[input.kind]
 if(!['ideology','party','generation'].includes(input.kind))throw new RangeError('invalid support kind')
 return ideologySupportAfter(input.current,input.utilities,input.temperature,Math.LN2/halfLife,input.years)
}
// §17: dimensionless gain/loss multipliers scale the reference rate separately.
// This is a provisional interpretation of the class half-life, not a new fixed coefficient.
export function configuredClassConsciousness(input,overrides={}){
 const rate=Math.LN2/sm08ParameterValues(overrides).classHalfLife
 return classConsciousnessAfter(input.current,input.commonInterest,input.organization,input.experience,input.diversity,rate*nonnegative(input.gainMultiplier,'gain multiplier'),rate*nonnegative(input.lossMultiplier,'loss multiplier'),input.years)
}
export function configuredFactionIntegration(input,overrides={}){
 return factionIntegrationAfter(input.current,input.target,sm08ParameterValues(overrides).factionHalfLife,input.years)
}
// §6: source inputs sustain or reactivate memory; absent inputs imply decay.
export function configuredIdeologicalMemory(input,overrides={}){
 return posthumousInfluence(input.current,input.works,input.school,input.revival,input.worksRate,input.schoolRate,input.revivalRate,Math.LN2/sm08ParameterValues(overrides).memoryHalfLife,input.years)
}
export function configuredIdeologyBirthHazard(input,overrides={}){
 if(typeof input.eligible!=='boolean'||typeof input.primordial!=='boolean')throw new RangeError('explicit eligibility and primordial status required')
 const p=sm08ParameterValues(overrides)
 const base=nonnegative(input.base,'base')*(input.primordial?p.earlyFormationMultiplier:p.formationMultiplier)
 const rate=ideologyBirthHazard(base,input.knowledge,input.communication,input.grievance,input.experience,input.diversity,input.alpha,input.beta,input.a,input.b,input.c)
 return input.eligible?rate:0
}
// §31: old 66.7% reference is diagnostic only; never selects a revolution.
export function configuredRevolutionAssessment(input,overrides={}){
 if(typeof input.eligible!=='boolean')throw new RangeError('explicit eligibility required')
 const p=sm08ParameterValues(overrides),support=fraction(input.support,'support')
 return {referenceReached:support>=p.legacyRevolutionReference,hazard:input.eligible?revolutionHazard(input.base,input.sensitivity,input.revolutionUtility,input.statusQuoUtility):0}
}
