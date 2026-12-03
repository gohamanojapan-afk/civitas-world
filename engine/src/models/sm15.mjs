// SM-15 §13. Research, learning, application and loss share a rate unit.
import { finite, nonnegative } from './numeric.mjs'

export function knowledgeChange({ research, transfer, spillover, loss }) {
  return finite(nonnegative(research, 'research') + nonnegative(transfer, 'transfer') +
    nonnegative(spillover, 'spillover') - nonnegative(loss, 'loss'), 'knowledge change')
}

export function knowledgeTransfer(sourceKnowledge, recipientKnowledge, contact, absorption, rate) {
  const gap = Math.max(0, nonnegative(sourceKnowledge, 'source knowledge') -
    nonnegative(recipientKnowledge, 'recipient knowledge'))
  const factors = [rate, contact, absorption].map(x => nonnegative(x, 'transfer factor'))
  if (gap === 0 || factors.includes(0)) return 0
  return finite(factors.reduce((product, factor) => product * factor, gap), 'knowledge transfer')
}

import {fraction} from './numeric.mjs'
import {hazardProbability} from './sm01.mjs'
// §5 independent layers; knowledge stock is not capped.
export function technologyLayers(knowledge,application,production,adoption){return {knowledge:nonnegative(knowledge,'knowledge'),application:fraction(application,'application'),production:fraction(production,'production'),adoption:fraction(adoption,'adoption')}}
// §10 normalized research inputs, external exponents.
export function researchCapacity(inputs,exponents,environment){if(inputs.length!==3||exponents.length!==3)throw new RangeError('three inputs');return finite(inputs.reduce((s,v,i)=>s*nonnegative(v,'input')**nonnegative(exponents[i],'exponent'),fraction(environment,'environment')),'capacity')}
// §14 diminishing research returns.
export function researchOutput(input,complexity,a,b,eta){return finite(nonnegative(a,'scale')*nonnegative(input,'input')**fraction(eta,'exponent')/(1+nonnegative(b,'complexity coefficient')*nonnegative(complexity,'complexity')),'output')}
// §15 discovery probability, not an event decision.
export function discoveryProbability(rate,years){return hazardProbability(rate,years)}
// §31 exact knowledge retention with constant preservation.
export function retainedKnowledge(stock,decay,preservation,years){return nonnegative(stock,'stock')*Math.exp(-nonnegative(decay,'decay')*(1-fraction(preservation,'preservation'))*nonnegative(years,'years'))}
// §30–32 independent preservation media; accessible knowledge is a subset.
export function knowledgePreservationProfile(media,saved,accessible){if(media.length!==4)throw new RangeError('four media');nonnegative(saved,'saved');nonnegative(accessible,'accessible');if(accessible>saved)throw new RangeError('accessible exceeds saved');return {media:media.map(v=>fraction(v,'preservation')),saved,accessible,dormant:saved-accessible}}
