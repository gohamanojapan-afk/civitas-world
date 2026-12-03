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
