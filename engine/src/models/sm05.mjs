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
