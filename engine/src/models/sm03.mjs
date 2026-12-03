// SM-03 §1. All values are counts in the same accounting interval.
import { count } from './numeric.mjs'

export function populationAfterFlows({ population, births, deaths, arrivals, departures }) {
  const next = BigInt(count(population, 'population')) + BigInt(count(births, 'births')) +
    BigInt(count(arrivals, 'arrivals')) - BigInt(count(deaths, 'deaths')) -
    BigInt(count(departures, 'departures'))
  return count(Number(next), 'resulting population')
}
