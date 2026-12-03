// SM-12 §8. Half-life and elapsed use the same time unit.
import { finite, nonnegative } from './numeric.mjs'

export function diplomaticMemoryAfter(memory, halfLife, elapsed) {
  finite(memory, 'memory')
  if (nonnegative(halfLife, 'half-life') === 0) throw new RangeError('half-life must be positive')
  return memory * 2 ** (-nonnegative(elapsed, 'elapsed') / halfLife)
}

export function importDependence(partnerImports, domesticOutput, totalImports) {
  nonnegative(partnerImports, 'partner imports')
  nonnegative(domesticOutput, 'domestic output')
  nonnegative(totalImports, 'total imports')
  if (partnerImports > totalImports) throw new RangeError('partner imports exceed total imports')
  if (totalImports === 0) return 0
  return (partnerImports / totalImports) / (1 + domesticOutput / totalImports)
}

import {fraction,sameLength} from './numeric.mjs'
// §1: ordered directional axes, original 100-point scale.
export function diplomaticProfile(values){if(values.length!==12)throw new RangeError('twelve axes');return values.map((v,i)=>{finite(v,'axis');if(v>100||v<([0,6,7,11].includes(i)?-100:0))throw new RangeError('axis range');return v})}
// §5: constant event intensity over interval; bounded score.
export function diplomaticMemoryAccumulation(current,severity,association,decay,years){sameLength(severity,association);fraction(current/100,'memory');nonnegative(decay,'decay');nonnegative(years,'years');const input=finite(severity.reduce((s,v,i)=>s+nonnegative(v,'severity')*fraction(association[i],'association'),0),'input');return Math.min(100,finite(current*Math.exp(-decay*years)+input*(decay===0?years:-Math.expm1(-decay*years)/decay),'memory'))}
// §11: weighted Euclidean distance on original 100-point axes.
export function diplomaticIdeologyDistance(a,b,weights){sameLength(a,b);sameLength(a,weights);return Math.sqrt(finite(a.reduce((s,v,i)=>{fraction(v/100,'axis');fraction(b[i]/100,'axis');return s+nonnegative(weights[i],'weight')*(v-b[i])**2},0),'distance squared'))}
// §16: normalized drivers; caller supplies coefficients.
export function threatRecognition(values,weights){if(values.length!==5||weights.length!==5)throw new RangeError('five axes');const z=finite(values.reduce((s,v,i)=>s+(i===4?-1:1)*fraction(v,'driver')*nonnegative(weights[i],'weight'),0),'signal');return 1/(1+Math.exp(-z))}
// §18: aligned third-party threat vectors, excluding the two parties.
export function commonThreat(a,b){if(a.length!==b.length)throw new RangeError('aligned third parties');return a.reduce((m,v,i)=>Math.max(m,Math.sqrt(fraction(v,'threat')*fraction(b[i],'threat'))),0)}
// §26: same utility units.
export function treatyUtility(benefit,cost,risk){return finite(nonnegative(benefit,'benefit')-nonnegative(cost,'cost')-nonnegative(risk,'risk'),'utility')}
// §33: concentration of positive import volumes.
export function importConcentration(volumes){const total=finite(volumes.reduce((s,v)=>s+nonnegative(v,'volume'),0),'total');return total===0?null:volumes.reduce((s,v)=>s+(v/total)**2,0)}
