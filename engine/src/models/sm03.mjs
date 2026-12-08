// SM-03 §1. All values are counts in the same accounting interval.
import { count } from './numeric.mjs'

export function populationAfterFlows({ population, births, deaths, arrivals, departures }) {
  const p=count(population,'population'),b=count(births,'births'),a=count(arrivals,'arrivals'),d=count(deaths,'deaths'),e=count(departures,'departures')
  const incoming=p+b+a,outgoing=d+e
  // Exact safe integer sums; BigInt fallback for large cancelling flows.
  if(Number.isSafeInteger(incoming)&&Number.isSafeInteger(outgoing))return count(incoming-outgoing,'resulting population')
  return count(Number(BigInt(p)+BigInt(b)+BigInt(a)-BigInt(d)-BigInt(e)),'resulting population')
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

// SM-03 §11: all food flows annual-equivalent; consumption per person per year.
export function foodSupportedPopulation(domestic,imports,exports,reserve,loss,consumption){
 for(const v of [domestic,imports,exports,reserve,loss,consumption])nn(v);if(consumption===0)throw new RangeError('positive consumption required');const net=domestic+imports+reserve-exports-loss;if(!Number.isFinite(net))throw new RangeError('nonfinite food balance');return nn(Math.max(0,net)/consumption)
}
// §12: explicit zero-capacity cases, no arbitrary epsilon.
export function populationPressure(population,capacity){nn(population);nn(capacity);return capacity===0?(population===0?0:Infinity):population/capacity}
// §22: exact solution with constant exchange and rates; no state mutation.
export function diasporaConnection(current,decay,reinforcement,exchange,years){
 for(const v of [current,decay,reinforcement,exchange,years])nn(v);if(current>1)throw new RangeError('connection outside [0,1]');const gain=nn(reinforcement*exchange),rate=nn(decay+gain);if(rate===0||years===0)return current;const w=-Math.expm1(-rate*years);return current*(1-w)+(gain/rate)*w
}
// §46: caller supplies a reproducible uniform draw; expectation preserved.
export function stochasticPopulationRound(expected,uniform){nn(expected);if(!Number.isFinite(uniform)||uniform<0||uniform>=1)throw new RangeError('uniform outside [0,1)');const floor=Math.floor(expected);return count(floor+(uniform<expected-floor?1:0),'rounded population')}
// §19: atomic transfer proposal, preserving residents plus travelers.
export function migrationTransitBalance(origin,transit,destination,departures,arrivals){
 for(const v of [origin,transit,destination,departures,arrivals])count(v,'population');if(departures>origin)throw new RangeError('departures exceed origin');const pending=BigInt(transit)+BigInt(departures)-BigInt(arrivals);if(pending<0n)throw new RangeError('arrivals exceed transit');return {origin:origin-departures,transit:count(Number(pending),'transit'),destination:count(Number(BigInt(destination)+BigInt(arrivals)),'destination')}
}

import {weightedMean} from './sm01.mjs'
import {fraction} from './numeric.mjs'
// SM-03 §8: demographic dependency, not economic dependency.
export function dependencyRatio(children,workingAge,elderly){for(const v of [children,workingAge,elderly])count(v,'age count');return workingAge===0?(children+elderly===0?0:Infinity):(children+elderly)/workingAge}
// §27: primary ethnic membership counts are mutually exclusive.
export function ethnicShares(counts){const total=counts.reduce((s,v)=>s+BigInt(count(v,'ethnic count')),0n);return counts.map(v=>total===0n?0:v/Number(total))}
// §29: one independent identity axis per call; four source weights supplied externally.
export function inheritedIdentity(values,weights){if(values.length!==4||weights.length!==4||values.some(v=>!Number.isFinite(v)||v<0||v>100))throw new RangeError('invalid identity inputs');return weightedMean(values,weights)}
// §30: language acquisition and attrition; no change to ethnicity or mother tongue.
export function languageProficiency(current,acquisition,contact,attrition,years){fraction(contact,'contact');return diasporaConnection(current,attrition,acquisition,contact,years)}
// §32: cultural distance; gain from separation, loss from contact and trust.
export function culturalDistance(current,alpha,contact,trust,beta,separation,years){fraction(contact,'contact');fraction(trust,'trust');fraction(separation,'separation');return diasporaConnection(current,nn(alpha)*contact*trust,beta,separation,years)}
// §§37,42: six independent integration axes, each with its own drivers.
export function socialIntegration(axes,years){if(axes.length!==6)throw new RangeError('six axes required');return axes.map(({current,alpha,contact,trust,beta,exclusion})=>{fraction(contact,'contact');fraction(trust,'trust');fraction(exclusion,'exclusion');return diasporaConnection(current,nn(beta)*exclusion,nn(alpha)*contact,trust,years)})}
// §33: score only; persistence and formation decisions belong to world laws.
export function ethnicFormationScore(values,weights){if(values.length!==5||weights.length!==5||values.some(v=>!Number.isFinite(v)||v<0||v>100))throw new RangeError('invalid formation inputs');return weightedMean(values,weights)}

// §3: annual single-year cohorts, final bin is open-ended; survivors supplied externally.
export function ageOneYear(survivors,births){if(survivors.length<76)throw new RangeError('single-year cohorts through at least age 75 required');count(births,'births');survivors.forEach(v=>count(v,'survivors'));const next=[births,...survivors.slice(0,-1)];const last=next.length-1;next[last]=count(Number(BigInt(next[last])+BigInt(survivors[last])),'oldest cohort');return next}
export function ageBandTotals(cohorts){if(cohorts.length<76)throw new RangeError('insufficient age resolution');const sums=Array(6).fill(0n);cohorts.forEach((v,i)=>{sums[Math.min(5,Math.floor(i/15))]+=BigInt(count(v,'cohort'))});return sums.map(v=>count(Number(v),'age band'))}
// §5: baseline hazard multiplied by health modifier plus additional hazards.
export function mortalityHazards(baseline,healthModifier,additional){return [nn(nn(baseline)*nn(healthModifier)),...additional.map(nn)]}
// §16: normalized weights; eight push dimensions.
export function migrationPush(values,weights){if(values.length!==8||weights.length!==8)throw new RangeError('eight dimensions required');return weightedMean(values,weights)}
// §43: raw signed weighted utility; no event selection.
export function politicalMovementUtility(values,weights){if(values.length!==5||weights.length!==5)throw new RangeError('five dimensions required');const result=values.reduce((s,v,i)=>s+(i===4?-1:1)*nn(v)*nn(weights[i]),0);if(!Number.isFinite(result))throw new RangeError('nonfinite utility');return result}
// §46: systematic randomized allocation; one external uniform draw, exact total.
export function allocatePopulation(total,probabilities,uniform){count(total,'total');if(!probabilities.length||!Number.isFinite(uniform)||uniform<0||uniform>=1)throw new RangeError('invalid allocation');const sum=probabilities.reduce((s,p)=>s+fraction(p,'probability'),0);if(Math.abs(sum-1)>1e-12)throw new RangeError('probabilities must sum to one');let cumulative=0,previous=0;return probabilities.map((p,i)=>{cumulative+=p;const boundary=i===probabilities.length-1?total:Math.min(total,Math.max(previous,Math.floor(total*(cumulative/sum)+uniform)));const n=boundary-previous;previous=boundary;return n})}
export function integerMortality(population,rates,years,uniform){const p=competingHazardProbabilities(rates,years);const [survivors,...deaths]=allocatePopulation(population,[p.none,...p.events],uniform);return {survivors,deaths}}

// §20: response functions evaluated externally; no assumed response coefficients.
export function refugeeHazard(base,severityResponse,vulnerabilityResponse,accessResponse){return nn(nn(base)*nn(severityResponse)*nn(vulnerabilityResponse)*nn(accessResponse))}
// §20: evacuation demand and actual movement are distinct; blocked people remain.
export function evacuationBalance(population,desired,capacity){for(const v of [population,desired,capacity])count(v,'evacuation count');if(desired>population)throw new RangeError('demand exceeds population');const evacuated=Math.min(desired,capacity);return {evacuated,blocked:desired-evacuated,remaining:population-evacuated}}
// §§24,47: split additive integer quantities using explicitly supplied transfers.
// Monetary amounts must use integer minor units; nonportable assets are not passed as transfers.
export function splitAdditiveStocks(stocks,transfers){if(stocks.length!==transfers.length)throw new RangeError('stock vectors differ');const remaining=stocks.map((v,i)=>{count(v,'stock');count(transfers[i],'transfer');if(transfers[i]>v)throw new RangeError('transfer exceeds stock');return v-transfers[i]});return {remaining,transferred:[...transfers]}}
export function mergeAdditiveStocks(a,b){if(a.length!==b.length)throw new RangeError('stock vectors differ');return a.map((v,i)=>count(Number(BigInt(count(v,'stock'))+BigInt(count(b[i],'stock'))),'merged stock'))}
// §47: intensive attributes can be combined only for already compatible groups.
export function mergeIntensiveAttribute(a,b,popA,popB){count(popA,'population');count(popB,'population');if(!Number.isFinite(a)||!Number.isFinite(b)||popA+popB===0)throw new RangeError('invalid intensive attribute');const t=popA+popB;return a*(popA/t)+b*(popB/t)}
// §17: raw weighted destination benefits minus explicit travel cost.
export function migrationDestinationUtility(values,weights,cost){if(values.length!==weights.length||!values.length)throw new RangeError('invalid dimensions');const u=values.reduce((s,v,i)=>s+nn(v)*nn(weights[i]),0)-nn(cost);if(!Number.isFinite(u))throw new RangeError('nonfinite utility');return u}
