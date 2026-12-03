// SM-03 §1. All values are counts in the same accounting interval.
import { count } from './numeric.mjs'

export function populationAfterFlows({ population, births, deaths, arrivals, departures }) {
  const next = BigInt(count(population, 'population')) + BigInt(count(births, 'births')) +
    BigInt(count(arrivals, 'arrivals')) - BigInt(count(deaths, 'deaths')) -
    BigInt(count(departures, 'departures'))
  return count(Number(next), 'resulting population')
}

import {competingHazardProbabilities, weightedGeometricMean} from './sm01.mjs'
function nn(x){if(!Number.isFinite(x)||x<0)throw new RangeError('expected nonnegative finite value');return x}
// SM-03 §4: annual age-specific fertility, elapsed in years; expected counts.
export function expectedBirths(femaleCounts, fertilityRates, years){
 nn(years);if(femaleCounts.length!==fertilityRates.length)throw new RangeError('age vectors differ');return nn(years*femaleCounts.reduce((s,n,i)=>s+count(n,'female population')*nn(fertilityRates[i]),0))
}
// §§5–6: mutually exclusive death causes, no integer realization here.
export function expectedDeathsByCause(population, rates, years){
 count(population,'population');const p=competingHazardProbabilities(rates,years);return {survivors:population*p.none,deaths:p.events.map(v=>population*v)}
}
// §10: physical survival and social capacity remain separate.
export function populationCapacities(food,water,social,weights){
 if(social.length!==4||weights.length!==4)throw new RangeError('four social capacities required');return {survival:Math.min(nn(food),nn(water)),social:weightedGeometricMean(social,weights)}
}
// §17: utilities include staying; temperature shares utility units.
export function destinationProbabilities(utilities,temperature){
 if(!Number.isFinite(temperature)||temperature<=0||!utilities.length||!utilities.every(Number.isFinite))throw new RangeError('invalid utilities or temperature');const peak=utilities.reduce((a,b)=>Math.max(a,b),-Infinity);const w=utilities.map(u=>Math.exp((u-peak)/temperature));const total=w.reduce((a,b)=>a+b,0);return w.map(v=>v/total)
}
// §18: all limits are people per interval.
export function constrainedMigration(desired,transport,finance,admission){return Math.min(...[desired,transport,finance,admission].map(v=>count(v,'migration limit')))}
