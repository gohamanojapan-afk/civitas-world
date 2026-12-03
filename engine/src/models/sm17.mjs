// SM-17 §19. All supplied rates use the same time unit.
import { finite, nonnegative } from './numeric.mjs'

export function culturalCapitalChange(capital, investment, decayRate, destruction) {
  return finite(nonnegative(investment, 'investment') -
    nonnegative(decayRate, 'decay rate') * nonnegative(capital, 'capital') -
    nonnegative(destruction, 'destruction'), 'cultural capital change')
}

import {fraction} from './numeric.mjs'
import {hazardProbability} from './sm01.mjs'
export function culturalProfile(creation,capital,adoption,diversity,preservation,influence){return {creation:nonnegative(creation,'creation'),capital:nonnegative(capital,'capital'),adoption:fraction(adoption,'adoption'),diversity:fraction(diversity,'diversity'),preservation:fraction(preservation,'preservation'),influence:fraction(influence,'influence')}}
export function culturalCreationHazard(base,inputs,exponents){if(inputs.length!==5||exponents.length!==5)throw new RangeError('five inputs');return finite(inputs.reduce((s,v,i)=>s*Math.pow(nonnegative(v,'input'),nonnegative(exponents[i],'exponent')),nonnegative(base,'base')),'hazard')}
export function culturalCreationProbability(rate,years){return hazardProbability(rate,years)}
export function culturalAdoptionAfter(current,sourceShares,rates,decay,years){fraction(current,'adoption');if(sourceShares.length!==rates.length)throw new RangeError('aligned sources');const incoming=finite(sourceShares.reduce((s,v,i)=>s+fraction(v,'source')*nonnegative(rates[i],'rate'),0),'incoming');const total=finite(incoming+nonnegative(decay,'decay'),'total');nonnegative(years,'years');if(total===0)return current;return current*Math.exp(-total*years)+incoming/total*(-Math.expm1(-total*years))}
export function artifactEvaluation(values){if(values.length!==8)throw new RangeError('eight axes');return values.map(v=>fraction(v,'evaluation'))}
export function culturalCapitalAfter(stock,investment,decay,destruction,years){[stock,investment,decay,destruction,years].forEach(v=>nonnegative(v,'quantity'));const net=investment-destruction;return Math.max(0,finite(decay===0?stock+net*years:stock*Math.exp(-decay*years)+net/decay*(-Math.expm1(-decay*years)),'capital'))}

// §28 price response supplied externally; exponents are configurable.
export function culturalDemand(population,income,leisure,attraction,priceResponse,alpha,beta){return finite(nonnegative(population,'population')*Math.pow(nonnegative(income,'income'),nonnegative(alpha,'alpha'))*Math.pow(nonnegative(leisure,'leisure'),nonnegative(beta,'beta'))*nonnegative(attraction,'attraction')*nonnegative(priceResponse,'price response'),'demand')}
// §34 expected trips per period, before capacity allocation.
export function travelDemand(population,eligibility,attraction,cost,safety,access,alpha,beta){return finite(nonnegative(population,'population')*fraction(eligibility,'eligibility')*Math.pow(fraction(attraction,'attraction'),nonnegative(alpha,'alpha'))*Math.exp(-nonnegative(beta,'beta')*nonnegative(cost,'cost'))*fraction(safety,'safety')*fraction(access,'access'),'demand')}
export function feasibleTrips(demand,transport,lodging,budget){return Math.floor(Math.min(...[demand,transport,lodging,budget].map(v=>nonnegative(v,'trip capacity'))))}
// §32 snapshot: visitors are not migrants.
export function presentPopulation(residents,away,visitors){[residents,away,visitors].forEach(v=>{if(!Number.isSafeInteger(v)||v<0)throw new RangeError('population count')});if(away>residents)throw new RangeError('away exceeds residents');const result=residents-away+visitors;if(!Number.isSafeInteger(result))throw new RangeError('population overflow');return result}
// §38 actual expenditures, not direct GDP increments.
export function tourismExpenditure(trips,sectorSpend){nonnegative(trips,'trips');return sectorSpend.map(v=>finite(trips*nonnegative(v,'spending per trip'),'expenditure'))}
// §39 independent dependency ratios; null for undefined denominator.
export function tourismDependency(parts,totals){if(parts.length!==4||totals.length!==4)throw new RangeError('four axes');return parts.map((v,i)=>{nonnegative(v,'part');const t=nonnegative(totals[i],'total');if(v>t)throw new RangeError('part exceeds total');return t===0?null:v/t})}
// §24 explicit approved Euler expression; reject steps that produce negative stock.
export function heroicInfluenceAfter(current,achievement,memory,education,decay,years){[current,achievement,memory,education,decay,years].forEach(v=>nonnegative(v,'input'));return nonnegative(finite(current+years*(achievement+memory+education-decay*current),'influence'),'influence')}

// §43 independent axes, no military or GDP input.
export function culturalInfluenceProfile(values){if(values.length!==6)throw new RangeError('six axes');return values.map(v=>fraction(v,'influence'))}
// §44 relative shares of externally evaluated cultural influence.
export function culturalInfluenceShares(values){const total=finite(values.reduce((s,v)=>s+nonnegative(v,'influence'),0),'total');return values.map(v=>total===0?0:v/total)}
// §18 physical copy capacity, all inputs in copies per period.
export function feasibleArtifactCopies(demand,materials,labor,equipment){return Math.floor(Math.min(...[demand,materials,labor,equipment].map(v=>nonnegative(v,'copy capacity'))))}
// §20–21 rediscovery changes accessibility, not total preserved information.
export function culturalRediscovery(saved,accessible,recovered){[saved,accessible,recovered].forEach(v=>nonnegative(v,'information'));if(accessible>saved||recovered>saved-accessible)throw new RangeError('rediscovery exceeds preserved information');return {saved,accessible:accessible+recovered,dormant:saved-accessible-recovered}}
// §47 candidate weighted index, no golden-age event decision.
export function culturalVitality(values,weights){if(values.length!==5||weights.length!==5)throw new RangeError('five axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'vitality')*weights[i],0)}
// §49 independent trajectories.
export function civilizationCultureProfile(governance,economy,culture){return {governance:fraction(governance,'governance'),economy:fraction(economy,'economy'),culture:fraction(culture,'culture')}}

// §8 ten distinct channel contributions; caller resolves overlap.
export function culturalTransmissionChannels(values){if(values.length!==10)throw new RangeError('ten channels');return values.map(v=>nonnegative(v,'channel rate'))}
// §6 budget constraint in common monetary units, not a ledger posting.
export function feasibleCulturalFunding(request,budget){return Math.min(nonnegative(request,'request'),nonnegative(budget,'budget'))}
// §42 incremental physical loads, per visitor-day.
export function tourismEnvironmentalLoads(visitorDays,perDay){return perDay.map(v=>finite(nonnegative(visitorDays,'visitor days')*nonnegative(v,'load per day'),'load'))}
// §45 independent cultural affinity and political support.
export function culturalPoliticalProfile(affinity,support){return {affinity:fraction(affinity,'affinity'),support:fraction(support,'support')}}
// §26 independent historical claim, legal title, resident will, legitimacy.
export function historicalClaimProfile(claim,title,consent,legitimacy){return [claim,title,consent,legitimacy].map(v=>fraction(v,'assessment'))}
