// SM-12 §8. Half-life and elapsed use the same time unit.
import { finite, nonnegative } from './numeric.mjs'

export function diplomaticMemoryAfter(memory, halfLife, elapsed) {
  finite(memory, 'memory')
  if (nonnegative(halfLife, 'half-life') === 0) throw new RangeError('half-life must be positive')
  return memory * 2 ** (-nonnegative(elapsed, 'elapsed') / halfLife)
}

export function importDependence(partnerImports, domesticOutput, totalImports) {
  nonnegative(partnerImports, 'partner imports')
  nonnegative(domesticOutput, 'domestic output')
  nonnegative(totalImports, 'total imports')
  if (partnerImports > totalImports) throw new RangeError('partner imports exceed total imports')
  if (totalImports === 0) return 0
  return (partnerImports / totalImports) / (1 + domesticOutput / totalImports)
}
