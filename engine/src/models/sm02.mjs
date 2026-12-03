// SM-02 §2. Coordinates in radians, result in the radius unit.
import { finite, nonnegative } from './numeric.mjs'

export function greatCircleDistance(first, second, radius) {
  const lat1 = finite(first.latitude, 'first latitude')
  const lat2 = finite(second.latitude, 'second latitude')
  const lon1 = finite(first.longitude, 'first longitude')
  const lon2 = finite(second.longitude, 'second longitude')
  nonnegative(radius, 'radius')
  if (Math.abs(lat1) > Math.PI / 2 || Math.abs(lat2) > Math.PI / 2 ||
      Math.abs(lon1) > Math.PI || Math.abs(lon2) > Math.PI) {
    throw new RangeError('coordinates must be valid radians')
  }
  const a = Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
  return finite(radius * (2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))))), 'distance')
}

// SM-02 §3. Longitude span is the intended eastward extent, in radians.
export function sphericalTileArea(south, north, longitudeSpan, radius) {
  finite(south, 'southern latitude')
  finite(north, 'northern latitude')
  nonnegative(longitudeSpan, 'longitude span')
  nonnegative(radius, 'radius')
  if (south < -Math.PI / 2 || north > Math.PI / 2 || south > north || longitudeSpan > 2 * Math.PI) {
    throw new RangeError('invalid spherical tile bounds')
  }
  const angularArea = (Math.sin(north) - Math.sin(south)) * longitudeSpan
  return angularArea === 0 ? 0 : finite((angularArea * radius) * radius, 'tile area')
}

export function roadTravelTime(freeFlowTime, volume, capacity, coefficient, exponent) {
  nonnegative(freeFlowTime, 'free-flow time')
  nonnegative(volume, 'traffic volume')
  nonnegative(coefficient, 'congestion coefficient')
  if (nonnegative(capacity, 'capacity') === 0 || nonnegative(exponent, 'exponent') === 0) {
    throw new RangeError('capacity and exponent must be positive')
  }
  if (freeFlowTime === 0 || coefficient === 0) return freeFlowTime
  return finite(freeFlowTime * (1 + coefficient * (volume / capacity) ** exponent), 'road travel time')
}

import {fraction} from './numeric.mjs'
// §5 technology mitigates additional terrain costs.
export function terrainCostMultiplier(base,technology,coefficient){finite(base,'base');if(base<1)throw new RangeError('base below one');return 1+(base-1)/(1+nonnegative(technology,'technology')*nonnegative(coefficient,'coefficient'))}
// §6 eight mutually exclusive land uses; residual in input area units.
export function landAreaResidual(total,areas){nonnegative(total,'total');if(areas.length!==8)throw new RangeError('eight uses');return finite(total-areas.reduce((s,v)=>s+nonnegative(v,'area'),0),'residual')}
// §7 single proposed conversion, shared resource arbitration external.
export function landConversionProposal(area,building,legal,funding,utility){const cap=Math.min(...[area,building,legal,funding].map(v=>nonnegative(v,'area constraint')));finite(utility,'utility');return cap/(1+Math.exp(-utility))}
// §8 intensive use.
export function intensiveLandOutput(area,density,utilization,efficiency){return finite(nonnegative(area,'area')*nonnegative(density,'density')*fraction(utilization,'utilization')*nonnegative(efficiency,'efficiency'),'output')}
// §9 stable income capitalization only; null indicates alternative valuation required.
export function capitalizedLandValue(netIncome,rate,risk,growth){finite(netIncome,'income');const d=nonnegative(rate,'rate')+nonnegative(risk,'risk')-finite(growth,'growth');return d>0?finite(netIncome/d,'value'):null}
// §11 exact solution under constant rates.
export function infrastructureConditionAfter(condition,repair,decay,damage,years){fraction(condition,'condition');[repair,decay,damage,years].forEach(v=>nonnegative(v,'rate or time'));const k=finite(repair+decay+damage,'total rate');if(k===0)return condition;const eq=repair/k;return eq+(condition-eq)*Math.exp(-k*years)}

import {mineralReserveAfter} from './sm16.mjs'
import {hazardProbability} from './sm01.mjs'
// §13 reuse the shared mineral accounting kernel.
export function resourceReserveAfter(actual,known,discovered,extracted){return mineralReserveAfter(actual,known,discovered,extracted)}
// §14 factors are externally evaluated, dimensionless.
export function resourceDiscoveryProbability(base,factors,years){if(factors.length!==4)throw new RangeError('four factors');return hazardProbability(finite(factors.reduce((s,v)=>s*nonnegative(v,'factor'),nonnegative(base,'base rate')),'rate'),years)}
// §15 instantaneous rate, not an integrated stock.
export function renewableResourceRate(stock,capacity,growth,harvest){nonnegative(stock,'stock');if(nonnegative(capacity,'capacity')===0)throw new RangeError('capacity');return finite(nonnegative(growth,'growth')*stock*(1-stock/capacity)-nonnegative(harvest,'harvest'),'rate')}
export function maximumSustainableHarvest(capacity,growth){return finite(nonnegative(capacity,'capacity')*nonnegative(growth,'growth')/4,'harvest rate')}
// §16 five cost components in common units.
export function extractionCost(costs){if(costs.length!==5)throw new RangeError('five costs');return finite(costs.reduce((s,v)=>s+nonnegative(v,'cost'),0),'cost')}
// §17 configurable weights, normalized inputs.
export function resourceStrategicImportance(values,weights){if(values.length!==6||weights.length!==6)throw new RangeError('six axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return 100*values.reduce((s,v,i)=>s+fraction(v,'axis')*weights[i],0)}
// §23 null denotes unavailable legal route.
export function generalizedTransportCost(cost,time,risk,timeValue,riskValue,border,allowed){if(typeof allowed!=='boolean')throw new TypeError('allowed');[cost,time,risk,timeValue,riskValue,border].forEach(v=>nonnegative(v,'transport input'));return allowed?finite(cost+time*timeValue+risk*riskValue+border,'cost'):null}
