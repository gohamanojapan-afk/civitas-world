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
