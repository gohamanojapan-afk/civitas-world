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

import {fraction} from './numeric.mjs'
// §3 all temperature offsets in degrees Celsius.
export function regionalTemperature(base,season,global,regional,urban){return finite([base,season,global,regional,urban].reduce((s,v)=>s+finite(v,'temperature'),0),'temperature')}
// §6 integrated physical quantities, not rates.
export function atmosphericStockAfter(stock,human,natural,absorption){[stock,human,natural,absorption].forEach(v=>nonnegative(v,'quantity'));const v=finite(stock+human+natural-absorption,'stock');if(v<0)throw new RangeError('absorption exceeds stock');return v}
// §6 exact constant forcing energy balance.
export function climateTemperatureAfter(current,forcing,natural,capacity,feedback,years){finite(current,'temperature');const f=finite(finite(forcing,'forcing')+finite(natural,'natural forcing'),'total forcing');nonnegative(capacity,'capacity');if(capacity===0)throw new RangeError('zero capacity');nonnegative(feedback,'feedback');nonnegative(years,'years');if(feedback===0)return finite(current+f/capacity*years,'temperature');const z=feedback/capacity*years;return finite(current*Math.exp(-z)+f/feedback*(-Math.expm1(-z)),'temperature')}
// §8 bounded constant-rate soil recovery.
export function soilFertilityAfter(current,recovery,investment,degradation,years){fraction(current,'fertility');[recovery,investment,degradation,years].forEach(v=>nonnegative(v,'rate or time'));const net=investment-degradation;const v=recovery===0?current+net*years:current*Math.exp(-recovery*years)+(1+net/recovery)*(-Math.expm1(-recovery*years));return Math.max(0,Math.min(1,finite(v,'fertility')))}
// §9 normalized suitability factors, maximum in output units.
export function climateCropOutput(maximum,temperature,water,soil,technology){return nonnegative(maximum,'maximum')*[temperature,water,soil,technology].reduce((s,v)=>s*fraction(v,'factor'),1)}
// §14 stock and integrated flows in identical volume units.
export function watershedStockAfter(stock,flows){const v=finite(nonnegative(stock,'stock')+watershedWaterChange(flows),'water stock');if(v<0)throw new RangeError('water outflows exceed supply');return v}
// §16 zero demand convention: fully satisfied.
export function waterSatisfaction(available,demand){nonnegative(available,'available');nonnegative(demand,'demand');return demand===0?1:Math.min(1,available/demand)}
