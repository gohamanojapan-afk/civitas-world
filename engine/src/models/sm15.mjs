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
