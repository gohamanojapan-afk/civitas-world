// SM-08 §7. Axis values use the same 100-point scale.
import { finite, nonnegative, sameLength } from './numeric.mjs'

export function ideologicalAffinity(first, second, weights, sensitivity) {
  sameLength(first, second)
  sameLength(first, weights)
  nonnegative(sensitivity, 'sensitivity')
  const distance = Math.hypot(...first.map((value, i) => {
    const difference = finite(value, 'axis') / 100 - finite(second[i], 'axis') / 100
    return difference * Math.sqrt(nonnegative(weights[i], 'weight'))
  }))
  return sensitivity === 0 ? 100 : 100 * Math.exp(-sensitivity * distance)
}

import {fraction} from './numeric.mjs'
export function ideologyBirthHazard(base,K,C,G,E,D,alpha,beta,a,b,c){[base,alpha,beta,a,b,c].forEach(v=>nonnegative(v,'coefficient'));[K,C,G,E,D].forEach(v=>fraction(v,'driver'));return finite(base*K**alpha*C**beta*(1+a*G+b*E+c*D),'hazard')}
export function ideologyProfile(parents,weights,challenge,eta,innovation){if(challenge.length!==12||innovation.length!==12||parents.length!==weights.length||!parents.length)throw new RangeError('invalid axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights');parents.forEach(p=>{if(p.length!==12)throw new RangeError('axes');p.forEach(v=>fraction(v/100,'axis'))});finite(eta,'eta');return challenge.map((g,i)=>Math.max(0,Math.min(100,finite(parents.reduce((s,p,j)=>s+p[i]*weights[j],0)+eta*finite(g,'challenge')+finite(innovation[i],'innovation'),'axis'))))}
export function ideologyUtility(values,weights,cost){if(values.length!==5||weights.length!==5)throw new RangeError('five axes');return finite(values.reduce((s,v,i)=>s+finite(v,'value')*nonnegative(weights[i],'weight'),0)-nonnegative(cost,'cost'),'utility')}
export function ideologySupportAfter(current,utilities,temperature,rate,years){sameLength(current,utilities);current.forEach(v=>fraction(v,'share'));if(Math.abs(current.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('shares');if(nonnegative(temperature,'temperature')===0)throw new RangeError('positive temperature');nonnegative(rate,'rate');nonnegative(years,'years');utilities.forEach(v=>finite(v,'utility'));const peak=utilities.reduce((a,b)=>Math.max(a,b),-Infinity),w=utilities.map(v=>Math.exp((v-peak)/temperature)),sum=w.reduce((a,b)=>a+b,0),r=-Math.expm1(-rate*years);return current.map((v,i)=>v*(1-r)+r*w[i]/sum)}
export function classConsciousnessAfter(current,I,O,E,D,a,b,years){[current,I,O,E,D].forEach(v=>fraction(v,'driver'));[a,b,years].forEach(v=>nonnegative(v,'coefficient'));const gain=a*I*O*E,loss=b*D,k=finite(gain+loss,'rate');if(k===0)return current;return current+(gain/k-current)*(-Math.expm1(-k*years))}
export function partyFormationCapacity(values,exponents){if(values.length!==5||exponents.length!==5)throw new RangeError('five axes');values.forEach(v=>fraction(v,'axis'));exponents.forEach(v=>nonnegative(v,'exponent'));return values.reduce((s,v,i)=>s*v**exponents[i],1)}

// §6: exact constant-input solution, influence is nonnegative.
export function posthumousInfluence(H,W,S,R,a,b,c,d,years){[H,W,S,R,a,b,c,d,years].forEach(v=>nonnegative(v,'driver'));const input=finite(a*W+b*S+c*R,'input');return finite(d===0?H+input*years:H*Math.exp(-d*years)+input*(-Math.expm1(-d*years))/d,'influence')}
// §12: diversity preference, not mandatory divergence.
export function diversityAdjustedUtility(U,delta,F){return finite(finite(U,'utility')-nonnegative(delta,'coefficient')*fraction(F,'prevalence'),'utility')}
// §15: expected population, not integer realization.
export function expectedClassTransition(population,matrix){if(population.length!==11||matrix.length!==11)throw new RangeError('eleven classes required');population.forEach(v=>nonnegative(v,'population'));const out=Array(11).fill(0);matrix.forEach((row,i)=>{if(row.length!==11)throw new RangeError('eleven destinations');row.forEach(v=>fraction(v,'probability'));if(Math.abs(row.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('row sum');row.forEach((v,j)=>out[j]+=population[i]*v)});return out.map(v=>finite(v,'expected population'))}
export function partyTraits(values){if(values.length!==10)throw new RangeError('ten traits');values.forEach(v=>fraction(v,'trait'));return [...values]}
export function partySupportStructure(counts){if(counts.length!==5||counts.some((v,i)=>!Number.isSafeInteger(v)||v<0||(i>0&&v>counts[i-1])))throw new RangeError('nested support counts');return [...counts]}
export function partyFundsAfter(funds,revenues,cost){for(const v of [funds,...revenues,cost])if(typeof v!=='bigint'||v<0n)throw new RangeError('nonnegative minor units');return funds+revenues.reduce((a,b)=>a+b,0n)-cost}
export function partyMergeUtility(scale,power,finance,conflict,identity){return finite(nonnegative(scale,'scale')+nonnegative(power,'power')+nonnegative(finance,'finance')-nonnegative(conflict,'conflict')-nonnegative(identity,'identity'),'utility')}
