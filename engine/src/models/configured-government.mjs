import {sm07ParameterValues} from './sm07-parameters.mjs'
import {stateFormationCapacity,stateFormationProbability,administrativeDemand,administrativeReach,stateFunctionTrajectory} from './sm07.mjs'
import {fraction,nonnegative} from './numeric.mjs'
// SM07 §§1–3,29. Formation duration is a diagnostic range, never a gate.
// The law/event layer supplies eligibility and the base hazard and sensitivity.
export function configuredStateFormation(input,overrides={}){
 const p=sm07ParameterValues(overrides)
 const score=stateFormationCapacity(input.axes,[p.formationPopulationWeight,p.formationEconomyWeight,p.formationAdministrationWeight,p.formationSecurityWeight,p.formationCohesionWeight,p.formationLegitimacyWeight])
 const accumulatedYears=nonnegative(input.accumulatedYears,'accumulated years')
 return {score,probability:stateFormationProbability(score,input.base,input.sensitivity,p.formationReference,input.years,input.eligible),accumulation:accumulatedYears<p.formationYearsLow?'below-reference-range':accumulatedYears>p.formationYearsHigh?'above-reference-range':'within-reference-range'}
}
// SM07 §§7–8,29. Reference scales and conversion coefficients are explicit.
export function configuredAdministrativeLoad(input,overrides={}){
 const p=sm07ParameterValues(overrides)
 for(const k of ['referencePopulation','referenceArea'])if(nonnegative(input[k],k)===0)throw new RangeError('positive reference required')
 return {demand:administrativeDemand(input.population/input.referencePopulation,input.area/input.referenceArea,input.complexity,input.coefficients,[p.populationExponent,p.areaExponent]),reach:administrativeReach(input.travelDays,p.administrativeDelay)}
}
// SM07 §§12–13,18,29. Different political quantities evolve independently.
// Targets are external; historical memory decays naturally toward zero unless
// explicit maintenance/reactivation is supplied. No government change.
export function configuredGovernanceAdjustment(input,overrides={}){
 const p=sm07ParameterValues(overrides)
 const fields={governmentSupport:p.supportHalfLife,performanceLegitimacy:p.performanceHalfLife,institutionTrust:p.institutionTrustHalfLife,historicalLegitimacy:p.historicalLegitimacyHalfLife}
 const result={}
 for(const [key,halfLife] of Object.entries(fields)){
  const item=input[key]
  const target=key==='historicalLegitimacy'?(item.target??0):item.target
  result[key]=stateFunctionTrajectory([{current:item.current,target,halfLife}],input.years)[0]
 }
 if(!Array.isArray(input.autonomy)||input.autonomy.length!==5)throw new RangeError('five effective autonomy axes required')
 result.autonomy=stateFunctionTrajectory(input.autonomy.map(a=>({current:fraction(a.current,'effective autonomy'),target:a.target,halfLife:p.autonomyHalfLife})),input.years)
 return result
}
