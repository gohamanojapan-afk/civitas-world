// SM-05 §4. Capacities are measured in persons.
import { finite, nonnegative } from './numeric.mjs'

export function physicalUrbanCapacity({ food, housing, water }) {
  return Math.min(...[food, housing, water].map(x => nonnegative(x, 'capacity')))
}

// SM-05 §§6–7. Both population scales use persons.
export function urbanAgglomeration(population, referencePopulation, coefficient) {
  nonnegative(population, 'population')
  nonnegative(coefficient, 'coefficient')
  if (nonnegative(referencePopulation, 'reference population') === 0) {
    throw new RangeError('reference population must be positive')
  }
  if (coefficient === 0 || population === 0) return 1
  const ratio = population / referencePopulation
  const logarithm = Number.isFinite(ratio)
    ? Math.log1p(ratio)
    : Math.log(population) - Math.log(referencePopulation)
  return finite(1 + coefficient * logarithm, 'agglomeration')
}

export function urbanCongestion(population, infrastructureCapacity, coefficient) {
  nonnegative(population, 'population')
  nonnegative(coefficient, 'coefficient')
  if (nonnegative(infrastructureCapacity, 'infrastructure capacity') === 0) {
    throw new RangeError('infrastructure capacity must be positive')
  }
  if (coefficient === 0 || population === 0) return 1
  const scaledPopulation = Math.sqrt(coefficient) * (population / infrastructureCapacity)
  return 1 / (1 + scaledPopulation ** 2)
}

export function effectiveFacilityCapacity(design, condition, utilization, fit) {
  return finite(nonnegative(design, 'design capacity') * nonnegative(condition, 'condition') *
    nonnegative(utilization, 'utilization') * nonnegative(fit, 'technical fit'), 'effective capacity')
}

import {fraction} from './numeric.mjs'
// §15: candidate Cobb-Douglas kernel; exponents and productivity external.
export function potentialIndustrialOutput(productivity,capital,labor,alpha,beta){for(const v of [productivity,capital,labor,alpha,beta])nonnegative(v,'production input');if(productivity===0||(capital===0&&alpha>0)||(labor===0&&beta>0))return 0;return finite(productivity*capital**alpha*labor**beta,'potential output')}
// §16: input amounts and coefficients use consistent commodity units.
export function constrainedIndustrialOutput(potential,facility,inputs){let q=Math.min(nonnegative(potential,'potential'),nonnegative(facility,'facility'));for(const {available,perUnit} of inputs){nonnegative(available,'available');nonnegative(perUnit,'per unit');if(perUnit>0)q=Math.min(q,available/perUnit)}return q}
// §16: consumption proposal, no inventory mutation.
export function industrialInputRequirements(output,coefficients){nonnegative(output,'output');return coefficients.map(v=>finite(output*nonnegative(v,'coefficient'),'required input'))}
// §8: five normalized linkage dimensions; no metropolitan designation.
export function urbanLinkage(values,weights){if(values.length!==5||weights.length!==5)throw new RangeError('five dimensions required');values.forEach(v=>fraction(v,'linkage'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights must sum to one');return values.reduce((s,v,i)=>s+v*weights[i],0)}
// §9: signed attraction utility, externally supplied weights.
export function urbanAttractiveness(values,weights){if(values.length!==6||weights.length!==6)throw new RangeError('six dimensions required');return finite(values.reduce((s,v,i)=>s+(i<4?1:-1)*nonnegative(v,'value')*nonnegative(weights[i],'weight'),0),'utility')}
// §20: independent productivity ratios; null denotes absent denominator.
export function industrialProductivity(output,labor,capital){for(const v of [output,labor,capital])nonnegative(v,'input');return {labor:labor===0?null:finite(output/labor,'labor productivity'),capital:capital===0?null:finite(output/capital,'capital productivity')}}
// §25: non-storable service capacity for the same interval.
export function serviceOutput(staffCapacity,facilityCapacity,timeCapacity,demand){return Math.min(...[staffCapacity,facilityCapacity,timeCapacity,demand].map(v=>nonnegative(v,'capacity')))}
