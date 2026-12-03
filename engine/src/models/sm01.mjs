// SM-01 §§13–14, 18. Rates and elapsed time must use the same time unit.

function requireNonnegativeFinite(value, name) {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be finite and nonnegative`)
  }
}

export function hazardProbability(rate, elapsed) {
  requireNonnegativeFinite(rate, 'rate')
  requireNonnegativeFinite(elapsed, 'elapsed')
  if (rate === 0 || elapsed === 0) return 0
  return -Math.expm1(-rate * elapsed)
}

export function competingHazardProbabilities(rates, elapsed) {
  requireNonnegativeFinite(elapsed, 'elapsed')
  const candidates = Array.from(rates)
  for (const rate of candidates) requireNonnegativeFinite(rate, 'rate')

  const largestRate = candidates.reduce((largest, rate) => Math.max(largest, rate), 0)
  if (largestRate === 0 || elapsed === 0) {
    return { none: 1, events: candidates.map(() => 0) }
  }

  // Scale the weights first so summing rates near MAX_VALUE does not overflow.
  const weights = candidates.map(rate => rate / largestRate)
  const totalWeight = weights.reduce((total, weight) => total + weight, 0)
  const exposure = (largestRate * elapsed) * totalWeight
  const probability = -Math.expm1(-exposure)
  return {
    none: Math.exp(-exposure),
    events: weights.map(weight => probability * (weight / totalWeight)),
  }
}

export function decayMemory(value, rate, elapsed) {
  if (!Number.isFinite(value)) throw new RangeError('value must be finite')
  requireNonnegativeFinite(rate, 'rate')
  requireNonnegativeFinite(elapsed, 'elapsed')
  return value * Math.exp(-rate * elapsed)
}

// This score is an event tendency. Its use as a hazard is model-specific.
export function eventTendency(score, threshold, sensitivity) {
  if (!Number.isFinite(score) || !Number.isFinite(threshold)) {
    throw new RangeError('score and threshold must be finite')
  }
  requireNonnegativeFinite(sensitivity, 'sensitivity')
  if (sensitivity === 0 || score === threshold) return 0.5
  const difference = score - threshold
  const scaled = Number.isFinite(difference)
    ? sensitivity * difference
    : sensitivity * score - sensitivity * threshold
  if (scaled >= 0) return 1 / (1 + Math.exp(-scaled))
  const exponential = Math.exp(scaled)
  return exponential / (1 + exponential)
}

// SM-01 §§7–9. Factors are nonnegative on a common scale.
function normalizedWeights(factors, weights) {
  if (factors.length !== weights.length || factors.length === 0) {
    throw new RangeError('factors and weights must have the same positive length')
  }
  for (const factor of factors) requireNonnegativeFinite(factor, 'factor')
  for (const weight of weights) requireNonnegativeFinite(weight, 'weight')
  const peak = weights.reduce((largest, weight) => Math.max(largest, weight), 0)
  if (peak === 0) throw new RangeError('at least one weight must be positive')
  const scaled = weights.map(weight => weight / peak)
  const total = scaled.reduce((sum, weight) => sum + weight, 0)
  return scaled.map(weight => weight / total)
}

export function weightedMean(factors, weights) {
  const normalized = normalizedWeights(factors, weights)
  const peak = factors.reduce((largest, factor) => Math.max(largest, factor), 0)
  if (peak === 0) return 0
  const scaledMean = factors.reduce((sum, factor, i) => sum + (factor / peak) * normalized[i], 0)
  return peak * Math.min(1, scaledMean)
}

export function weightedGeometricMean(factors, weights) {
  const normalized = normalizedWeights(factors, weights)
  if (factors.some((factor, i) => factor === 0 && weights[i] > 0)) return 0
  const logarithm = factors.reduce((sum, factor, i) =>
    normalized[i] === 0 ? sum : sum + normalized[i] * Math.log(factor), 0)
  const peak = factors.reduce((largest, factor) => Math.max(largest, factor), 0)
  return Math.min(peak, Math.exp(logarithm))
}

export function bottleneck(factors) {
  if (factors.length === 0) throw new RangeError('at least one factor is required')
  return factors.reduce((smallest, factor) => {
    requireNonnegativeFinite(factor, 'factor')
    return Math.min(smallest, factor)
  }, Infinity)
}

// SM-01 §19. Thresholds are supplied by the owning model or scenario.
export function hysteresis(active, value, formationThreshold, retentionThreshold) {
  if (typeof active !== 'boolean' ||
      ![value, formationThreshold, retentionThreshold].every(Number.isFinite) ||
      retentionThreshold > formationThreshold) {
    throw new RangeError('invalid hysteresis state or thresholds')
  }
  return value >= (active ? retentionThreshold : formationThreshold)
}

// SM-01 §6: x and halfSaturation share units; maximum sets output units.
export function diminishingReturn(x, halfSaturation, maximum) {
  for (const [v,n] of [[x,'input'],[halfSaturation,'half saturation'],[maximum,'maximum']]) requireNonnegativeFinite(v,n)
  if (halfSaturation === 0) throw new RangeError('half saturation must be positive')
  const ratio = x > halfSaturation ? 1/(1+halfSaturation/x) : (x/halfSaturation)/(1+x/halfSaturation)
  return maximum * ratio
}

// SM-01 §17: exact constant-target relaxation; elapsed and tau share units.
export function relaxToward(current, target, elapsed, tau) {
  if (![current,target].every(Number.isFinite)) throw new RangeError('values must be finite')
  requireNonnegativeFinite(elapsed,'elapsed'); requireNonnegativeFinite(tau,'tau')
  if (tau === 0) throw new RangeError('tau must be positive')
  const exposure=elapsed/tau, w=-Math.expm1(-exposure)
  return current*Math.exp(-exposure)+target*w
}

// SM-01 §§3–5,26. Pure calculations; no state mutation or default coefficients.
export function stockAfterFlows(stock, inflow, outflow) {
  for (const [v,n] of [[stock,'stock'],[inflow,'inflow'],[outflow,'outflow']]) requireNonnegativeFinite(v,n)
  const result=stock>=outflow ? (stock-outflow)+inflow : inflow-(outflow-stock)
  requireNonnegativeFinite(result,'resulting stock'); return result
}
export function logisticRate(population, rate, capacity) {
  requireNonnegativeFinite(population,'population'); requireNonnegativeFinite(rate,'rate'); requireNonnegativeFinite(capacity,'capacity')
  if(capacity===0) throw new RangeError('capacity must be positive')
  if(population===0 || rate===0 || population===capacity) return 0
  const result=rate*population*(1-population/capacity)
  if(!Number.isFinite(result)) throw new RangeError('nonfinite logistic rate'); return result
}
export function relativeScale(value, reference) {
  if(!Number.isFinite(value)||!Number.isFinite(reference)||reference<=0) throw new RangeError('invalid reference scale')
  const result=value/reference
  if(!Number.isFinite(result)) throw new RangeError('nonfinite ratio'); return result
}

// SM-01 §4: candidate constant-rate growth kernels, no default coefficients.
export function linearGrowthAfter(stock,rate,elapsed){
 requireNonnegativeFinite(stock,'stock');requireNonnegativeFinite(elapsed,'elapsed');
 if(!Number.isFinite(rate))throw new RangeError('rate');
 const result=stock+rate*elapsed;requireNonnegativeFinite(result,'result');return result
}
export function exponentialGrowthAfter(stock,rate,elapsed){
 requireNonnegativeFinite(stock,'stock');requireNonnegativeFinite(elapsed,'elapsed');
 if(!Number.isFinite(rate))throw new RangeError('rate');
 if(stock===0||elapsed===0||rate===0)return stock;
 const result=Math.exp(Math.log(stock)+rate*elapsed);requireNonnegativeFinite(result,'result');return result
}
// §5: exact logistic solution for constant capacity and nonnegative growth.
export function logisticGrowthAfter(stock,rate,capacity,elapsed){
 for(const [v,n] of [[stock,'stock'],[rate,'rate'],[capacity,'capacity'],[elapsed,'elapsed']])requireNonnegativeFinite(v,n);
 if(capacity===0)throw new RangeError('capacity');
 if(stock===0||rate===0||elapsed===0||stock===capacity)return stock;
 const exposure=rate*elapsed,w=-Math.expm1(-exposure),e=Math.exp(-exposure);
 const result=stock<=capacity?Math.exp(Math.log(stock)-Math.log(e+(stock/capacity)*w)):capacity/(w+(capacity/stock)*e);
 requireNonnegativeFinite(result,'result');return Math.min(Math.max(stock,capacity),Math.max(Math.min(stock,capacity),result))
}
// §4: explicit threshold predicate; no event or state mutation.
export function thresholdReached(value,threshold){
 if(![value,threshold].every(Number.isFinite))throw new RangeError('threshold inputs');
 return value>=threshold
}

// §16 candidate zero-order hold on externally maintained signal history.
export function delayedSignal(history,now,delay,initial){
 if(!Number.isFinite(now)||!Number.isFinite(initial))throw new RangeError('time or initial');
 requireNonnegativeFinite(delay,'delay');
 let last=-Infinity,result=initial;
 for(const {time,value} of history){
  if(!Number.isFinite(time)||!Number.isFinite(value)||time<=last||time>now)throw new RangeError('invalid history');
  last=time;if(time<=now-delay)result=value;
 }
 return result
}
// §16–17 exact relaxation after an externally supplied onset time.
export function delayedRelaxation(current,target,start,end,onset,tau){
 if(![start,end,onset].every(Number.isFinite)||end<start)throw new RangeError('time interval');
 return relaxToward(current,target,Math.max(0,end-Math.max(start,onset)),tau)
}
// §18 candidate bounded activation; archive existence is not modified.
export function memoryActivation(current,maximum,exposure){
 requireNonnegativeFinite(current,'current');requireNonnegativeFinite(maximum,'maximum');requireNonnegativeFinite(exposure,'exposure');
 if(current>maximum)throw new RangeError('memory bound');
 return current+(maximum-current)*(-Math.expm1(-exposure))
}

// §23 independent timescales, selected by direction.
export function asymmetricRelaxation(current,target,elapsed,riseTau,fallTau){
 for(const t of [riseTau,fallTau]){requireNonnegativeFinite(t,'tau');if(t===0)throw new RangeError('tau')}
 return relaxToward(current,target,elapsed,target>=current?riseTau:fallTau)
}
// §§21–23 independent gross flows; no forced outcome.
export function independentChangeRates(build,destruction,decay,recovery){
 for(const v of [build,destruction,decay,recovery])requireNonnegativeFinite(v,'rate');
 const net=(build-destruction)+(recovery-decay);
 if(!Number.isFinite(net))throw new RangeError('net rate');
 return {build,destruction,decay,recovery,net}
}
// §24 candidate cubic rate on a normalized state; coefficients external.
export function bistableRate(state,threshold,speed){
 for(const v of [state,threshold,speed])requireNonnegativeFinite(v,'input');
 if(state>1||threshold<=0||threshold>=1)throw new RangeError('normalized state or threshold');
 return speed*state*(1-state)*(state-threshold)
}
// §25 illustrative scale benefit and burden, not a fixed model.
export function scaleBalance(scale,maximumBenefit,benefitScale,burdenAtReference,reference){
 for(const v of [scale,maximumBenefit,benefitScale,burdenAtReference,reference])requireNonnegativeFinite(v,'input');
 if(benefitScale===0||reference===0)throw new RangeError('scale');
 const benefit=maximumBenefit*(-Math.expm1(-scale/benefitScale));
 const burden=burdenAtReference===0?0:burdenAtReference*(scale/reference)**2;
 requireNonnegativeFinite(burden,'burden');return {benefit,burden,net:benefit-burden}
}
