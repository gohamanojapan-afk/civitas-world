// SM-04 §5. Each input is its available-to-required supply ratio.
import { finite, fraction, nonnegative } from './numeric.mjs'

export function agriculturalInputFactor({ labor, water, seed, energy, materials }) {
  return Math.min(1, ...[labor, water, seed, energy, materials].map(x => nonnegative(x, 'supply ratio')))
}

// SM-04 §6. The rate is per unit of input.
export function diminishingInputEfficiency(input, rate) {
  nonnegative(input, 'input')
  nonnegative(rate, 'rate')
  return input === 0 || rate === 0 ? 0 : -Math.expm1(-rate * input)
}

// SM-04 §21. Quantities use the same integer unit for one commodity.
export function foodAfterFlows({ stock, produced, imported, exported, consumed, discarded }) {
  const quantities = [stock, produced, imported, exported, consumed, discarded]
  if (quantities.some(value => !Number.isSafeInteger(value) || value < 0)) {
    throw new RangeError('food quantities must be nonnegative safe integers')
  }
  const [s, q, i, e, c, w] = quantities.map(BigInt)
  const result = s + q + i - e - c - w
  if (result < 0n || result > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError('resulting food stock outside representable range')
  }
  return Number(result)
}

export function reserveTarget(annualDemand, years) {
  return finite(nonnegative(annualDemand, 'annual demand') * nonnegative(years, 'reserve years'), 'reserve target')
}

export function storedFoodRemaining(initial, decayRate, time) {
  return nonnegative(initial, 'initial food') *
    Math.exp(-nonnegative(decayRate, 'decay rate') * nonnegative(time, 'elapsed time'))
}

export function grainDemand(baseDemand, price, basePrice, elasticityMagnitude) {
  nonnegative(baseDemand, 'base demand')
  nonnegative(elasticityMagnitude, 'elasticity magnitude')
  if (nonnegative(price, 'price') === 0 || nonnegative(basePrice, 'base price') === 0) {
    throw new RangeError('prices must be positive')
  }
  if (baseDemand === 0 || elasticityMagnitude === 0) return baseDemand
  return finite(baseDemand * Math.exp(-elasticityMagnitude * (Math.log(price) - Math.log(basePrice))), 'grain demand')
}

// SM-04 §2. Potential yield is output per unit area for the harvest period.
export function cropOutput({ area, potentialYield, suitability, fertility, inputFactor }) {
  const factors = [
    nonnegative(area, 'area'), nonnegative(potentialYield, 'potential yield'),
    fraction(suitability, 'suitability'), fraction(fertility, 'fertility'),
    fraction(inputFactor, 'input factor'),
  ]
  if (factors.includes(0)) return 0
  return finite(factors.reduce((output, value) => output * value, 1), 'crop output')
}

// SM-04 §27. All money inputs are per unit of the same commodity.
export function foodTradeMargin({ destinationPrice, originPrice, transportCost, riskCost }) {
  return finite(nonnegative(destinationPrice, 'destination price') -
    nonnegative(originPrice, 'origin price') - nonnegative(transportCost, 'transport cost') -
    nonnegative(riskCost, 'risk cost'), 'trade margin')
}

// §8: constant drivers over interval; bounded fertility index.
export function soilFertility(current,recovery,improvement,cultivation,erosion,years){fraction(current,'fertility');for(const v of [recovery,improvement,cultivation,erosion,years])nonnegative(v,'driver');const net=finite(improvement-cultivation-erosion,'net driver');const w=-Math.expm1(-recovery*years);const next=recovery===0?current+net*years:current+(1-current)*w+net*(w/recovery);return Math.max(0,Math.min(1,finite(next,'fertility')))}
// §12: rates per person per year, independently for each nutrient.
export function nutrientDemand(populations,rates,years){nonnegative(years,'years');if(populations.length!==rates.length||!rates.length)throw new RangeError('invalid groups');const n=rates[0].length;if(!n||rates.some(r=>r.length!==n))throw new RangeError('invalid nutrients');return Array.from({length:n},(_,j)=>finite(years*populations.reduce((s,p,i)=>s+nonnegative(p,'population')*nonnegative(rates[i][j],'rate'),0),'demand'))}
// §15: zero requirement has no deficit; ratio is not defined.
export function nutrientAdequacy(intake,demand){nonnegative(intake,'intake');nonnegative(demand,'demand');return demand===0?null:finite(intake/demand,'adequacy')}
// §16: exact solution with constant adequacy and rates.
export function nutritionState(current,adequacy,recovery,decline,years){fraction(current,'nutrition');nonnegative(adequacy,'adequacy');nonnegative(recovery,'recovery');nonnegative(decline,'decline');nonnegative(years,'years');const r=Math.min(1,adequacy),a=recovery*r,b=decline*(1-r),k=finite(a+b,'rate');if(k===0)return current;const w=-Math.expm1(-k*years);return current*(1-w)+a/k*w}
// §18: response multipliers supplied by owning models.
export function effectiveLabor(groups){return finite(groups.reduce((s,g)=>s+nonnegative(g.labor,'labor')*nonnegative(g.nutrition,'nutrition')*nonnegative(g.health,'health')*nonnegative(g.skill,'skill'),0),'effective labor')}
// §28: concentration of actual nonnegative supply volumes.
export function supplyConcentration(volumes){const total=finite(volumes.reduce((s,v)=>s+nonnegative(v,'volume'),0),'total');return total===0?null:volumes.reduce((s,v)=>s+(v/total)**2,0)}
