// SM-09 §10. Include nonaffiliation as a state. This produces expected counts.
import { finite, fraction, nonnegative, sameLength } from './numeric.mjs'

export function expectedAffiliations(population, transitionRows) {
  sameLength(population, transitionRows)
  const result = population.map(() => 0)
  for (let i = 0; i < population.length; i++) {
    const people = nonnegative(population[i], 'population')
    const row = transitionRows[i]
    sameLength(population, row)
    const total = row.reduce((sum, probability) => sum + fraction(probability, 'probability'), 0)
    if (Math.abs(total - 1) > 1e-12) throw new RangeError('transition row must sum to one')
    for (let j = 0; j < result.length; j++) {
      result[j] = finite(result[j] + people * (row[j] / total), 'expected population')
    }
  }
  return result
}

export const AUTOMATIC_SECULARIZATION = 0
// §30 and §40: weights are externally supplied, not embedded defaults.
function weightedAxes(values,weights,n){if(values.length!==n||weights.length!==n)throw new RangeError('axis count');values.forEach(v=>fraction(v,'axis'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+v*weights[i],0)}
export function religiousAuthority(values,weights){return weightedAxes(values,weights,8)}
export function religionSurvival(values,weights){return weightedAxes(values,weights,5)}
// §25: legal and effective policy remain independent.
export function religiousPolicyProfile(legal,effective){if(legal.length!==6||effective.length!==6)throw new RangeError('six axes');[...legal,...effective].forEach(v=>fraction(v,'policy'));return {legal:[...legal],effective:[...effective]}}
// §33: expected demand, before capacity constraints.
export function pilgrimageDemand(population,participation,cost,beta,attraction,access){nonnegative(population,'population');fraction(participation,'participation');nonnegative(cost,'cost');nonnegative(beta,'beta');fraction(attraction,'attraction');fraction(access,'access');return finite(population*participation*Math.exp(-beta*cost)*attraction*access,'demand')}
export function feasiblePilgrimage(demand,transport,lodging,funding,entry){return Math.min(...[demand,transport,lodging,funding,entry].map(v=>nonnegative(v,'capacity')))}
// §44: constant-target adjustment; no automatic secularization.
export function faithStrengthAfter(current,target,halfLife,years){fraction(current,'current');fraction(target,'target');nonnegative(years,'years');if(nonnegative(halfLife,'half life')===0)throw new RangeError('positive half life');return current+(target-current)*(-Math.expm1(-Math.LN2*years/halfLife))}

// §2: formation hazard, distinct from propagation.
export function religionFormationHazard(base,drivers,coefficients){if(drivers.length!==5||coefficients.length!==5)throw new RangeError('five drivers');nonnegative(base,'base');drivers.forEach(v=>fraction(v,'driver'));coefficients.forEach(v=>nonnegative(v,'coefficient'));return finite(base*(1+drivers.slice(0,4).reduce((s,v,i)=>s+v*coefficients[i],0))*(1+drivers[4]*coefficients[4]),'hazard')}
// §3: independent doctrine axes on approved 0–100 scale.
export function doctrineProfile(values){if(values.length!==12)throw new RangeError('twelve axes');values.forEach(v=>fraction(v/100,'axis'));return [...values]}
// §8
export function religiousCompatibility(values,weights,switchCost){if(values.length!==6||weights.length!==6)throw new RangeError('six axes');values.forEach(v=>fraction(v,'axis'));weights.forEach(v=>nonnegative(v,'weight'));return finite(values.reduce((s,v,i)=>s+v*weights[i],0)-nonnegative(switchCost,'cost'),'utility')}
// §12 exact solution for constant drivers
export function faithExperienceAfter(current,E,D,a,b,years){[current,E,D].forEach(v=>fraction(v,'driver'));[a,b,years].forEach(v=>nonnegative(v,'coefficient'));const gain=a*E,k=finite(gain+b*D,'rate');return k===0?current:current+(gain/k-current)*(-Math.expm1(-k*years))}
// §14
export function religiousOrganizationCapacity(values,exponents){if(values.length!==4||exponents.length!==4)throw new RangeError('four axes');values.forEach(v=>fraction(v,'axis'));exponents.forEach(v=>nonnegative(v,'exponent'));return values.reduce((s,v,i)=>s*v**exponents[i],1)}
// §20
export function religiousReformPressure(values,weights){return weightedAxes(values,weights,5)}
// §21
export function schismHazard(base,k,R,A,T,theta){nonnegative(base,'base');nonnegative(k,'sensitivity');[R,A,T,theta].forEach(v=>fraction(v,'driver'));return base/(1+Math.exp(-k*(R-A-T-theta)))}

import {proportionalIntegerAllocation,hiddenSupportTransfer} from './sm08.mjs'
// §§7,10: include unaffiliated state; secondary beliefs excluded.
export function integerAffiliations(population,rows){expectedAffiliations(population,rows);if(!population.every(Number.isSafeInteger)||!Number.isSafeInteger(population.reduce((a,b)=>a+b,0)))throw new RangeError('integer population required');const out=population.map(()=>0);population.forEach((n,i)=>proportionalIntegerAllocation(n,rows[i]).forEach((v,j)=>out[j]+=v));return out}
// §9: preserve independent channels, no unapproved aggregation.
export function propagationChannels(values){if(values.length!==9)throw new RangeError('nine channels');values.forEach(v=>fraction(v,'channel'));return [...values]}
// §11: candidate conditional inheritance distribution, no new births.
export function inheritedFaithDistribution(weights){if(!weights.length)throw new RangeError('empty distribution');weights.forEach(v=>nonnegative(v,'weight'));const total=finite(weights.reduce((a,b)=>a+b,0),'total');if(total===0)throw new RangeError('zero weights');return weights.map(v=>v/total)}
// §15: exact minor-unit budget diagnostic, not a ledger posting.
export function religiousBudgetChange(revenues,cost){if(revenues.length!==4||[...revenues,cost].some(v=>typeof v!=='bigint'||v<0n))throw new RangeError('four revenues and nonnegative minor units');return revenues.reduce((a,b)=>a+b,0n)-cost}
// §17: candidate training bottleneck, inputs in persons per period.
export function feasibleClergyTraining(applicants,education,funding,placements){return Math.min(...[applicants,education,funding,placements].map(v=>nonnegative(v,'capacity')))}
// §7: public/private expression does not change primary affiliation.
export function religiousExpressionTransfer(publicCount,privateCount,toPrivate,toPublic){return hiddenSupportTransfer(publicCount,privateCount,toPrivate,toPublic)}
// §18: candidate resource-constrained aid, no automatic conversion.
export function feasibleReligiousAid(demand,resources,delivery){return Math.min(...[demand,resources,delivery].map(v=>nonnegative(v,'capacity')))}

// §24 candidate normalized weighted distance, doctrine axes 0–100.
export function doctrineDistance(a,b,weights){doctrineProfile(a);doctrineProfile(b);return weightedAxes(a.map((v,i)=>Math.abs(v-b[i])/100),weights,12)}
// §24 candidate reconciliation score; no merger decision.
export function reconciliationScore(distance,grievance,threat,trust,compromise,weights){return weightedAxes([1-fraction(distance,'distance'),1-fraction(grievance,'grievance'),threat,trust,compromise],weights,5)}
// §42 candidate revival capacity, not event eligibility.
export function religiousRevivalCapacity(values,weights){return weightedAxes(values,weights,6)}
// §34 demand by sector, not realized spending.
export function pilgrimageSectorDemand(visitors,perVisitor){nonnegative(visitors,'visitors');return perVisitor.map(v=>finite(visitors*nonnegative(v,'per visitor'),'demand'))}
// §45 illustrative two-state propagation; all scale coefficients external.
export function faithAffiliationAfter(current,mission,trust,contact,compatibility,halfLife,years,compatScale,trustScale){[current,mission,trust,contact,compatibility].forEach(v=>fraction(v,'driver'));[halfLife,compatScale,trustScale].forEach(v=>{if(nonnegative(v,'scale')===0)throw new RangeError('positive scale')});nonnegative(years,'years');const target=1/(1+Math.exp(-((compatibility-.5)/compatScale+(trust-.5)/trustScale)));return current+(target-current)*(-Math.expm1(-Math.LN2/halfLife*mission*contact*years))}
