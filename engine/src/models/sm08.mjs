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
