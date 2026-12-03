// SM-16 §4. Time is expressed in years, phase in radians.
import { finite, nonnegative } from './numeric.mjs'

export function seasonalTemperatureOffset(amplitude, time, phase) {
  nonnegative(amplitude, 'amplitude')
  return amplitude * Math.cos(2 * Math.PI * (finite(time, 'time') % 1) - finite(phase, 'phase'))
}

// SM-16 §20. Extraction and quantity in situ use the same physical unit.
export function reserveAfterExtraction(actualReserve, extraction) {
  nonnegative(actualReserve, 'actual reserve')
  nonnegative(extraction, 'extraction')
  if (extraction > actualReserve) throw new RangeError('extraction exceeds actual reserve')
  return actualReserve - extraction
}

export function watershedWaterChange({ precipitation, inflow, outflow, evaporation, consumption }) {
  return finite(nonnegative(precipitation, 'precipitation') + nonnegative(inflow, 'inflow') -
    nonnegative(outflow, 'outflow') - nonnegative(evaporation, 'evaporation') -
    nonnegative(consumption, 'consumption'), 'water change')
}
