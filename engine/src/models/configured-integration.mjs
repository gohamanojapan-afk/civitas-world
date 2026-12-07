import {sm11ParameterValues} from './sm11-parameters.mjs'
import {joiningProbability,separationMovementHazard,nationalIdentityAfter,formerStateIdentityAfter} from './sm11.mjs'
import {nonnegative,finite,fraction} from './numeric.mjs'
// SM11 §§3,42,74: eligibility and political authorization remain external.
export function configuredIntegrationProbability(input,overrides={}){
 const p=sm11ParameterValues(overrides)
 return joiningProbability(input.utility,nonnegative(input.base,'base')*p.integrationMultiplier,input.years,input.eligible)
}
export function configuredSeparationHazard(input,overrides={}){
 const p=sm11ParameterValues(overrides)
 if(typeof input.eligible!=='boolean')throw new RangeError('eligibility required')
 const rate=separationMovementHazard(nonnegative(input.base,'base')*p.separationMultiplier,input.drivers,input.weights)
 return input.eligible?rate:0
}
export function configuredHegemonyHazard(input,overrides={}){
 const p=sm11ParameterValues(overrides)
 if(typeof input.eligible!=='boolean')throw new RangeError('eligibility required')
 const rate=finite(nonnegative(input.evaluatedRate,'evaluated rate')*p.hegemonyMultiplier,'hazard')
 return input.eligible?rate:0
}
// §26 and §74: separate economic and social exposure, no duplicate
// application of the SM03 social-integration state. Combined gain terms
// are a provisional interpretation of the two distinct source rates.
export function configuredNationalIdentity(input,overrides={}){
 const p=sm11ParameterValues(overrides)
 const gain=p.economicIdentityRate*fraction(input.economicContact,'economic contact')+p.socialIdentityRate*fraction(input.socialContact,'social contact')
 return nationalIdentityAfter(input.current,1,input.trust,input.discrimination,gain,input.lossRate,input.years)
}
export function configuredFormerStateIdentity(input,overrides={}){
 return formerStateIdentityAfter(input.current,sm11ParameterValues(overrides).identityMemoryHalfLife,input.years)
}
// Reference durations are diagnostics only, not forced events or deadlines.
export function configuredIntegrationAdjustment(input,overrides={}){
 const p=sm11ParameterValues(overrides)
 const band=(x,lo,hi)=>nonnegative(x,'elapsed years')<lo?'below-reference-range':x>hi?'above-reference-range':'within-reference-range'
 return {institution:band(input.institutionYears,p.institutionYearsLow,p.institutionYearsHigh),industry:band(input.industryYears,p.industryYearsLow,p.industryYearsHigh)}
}
