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

// G: illustrative cooperation index, not a treaty probability.
export function cooperationIndex(values,weights,offset,scale){if(values.length!==6||weights.length!==6)throw new RangeError('six axes');finite(offset,'offset');if(nonnegative(scale,'scale')===0)throw new RangeError('scale');const z=finite(values.reduce((s,v,i)=>{if(i===0){finite(v,'ideology');if(Math.abs(v)>1)throw new RangeError('ideology')}else fraction(v,'axis');return s+(i===1?-1:1)*v*nonnegative(weights[i],'weight')},0)-offset,'signal');return 1/(1+Math.exp(-z/scale))}
// §27: separate intent and capability, no automatic breach decision.
export function treatyComplianceProfile(intent,capacity){return {intent:fraction(intent,'intent'),capacity:fraction(capacity,'capacity')}}
// §39: mutually acceptable options, no forced choice.
export function acceptableNegotiationOptions(options,reservations){if(!reservations.length)throw new RangeError('parties');reservations.forEach(v=>finite(v,'reservation'));return options.filter(o=>{sameLength(o.utilities,reservations);o.utilities.forEach(v=>finite(v,'utility'));return o.utilities.every((v,i)=>v>=reservations[i])})}
// §42: candidate mediation score.
export function mediationCapacity(values,weights){if(values.length!==4||weights.length!==4)throw new RangeError('four axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'axis')*weights[i],0)}
// §46: six separate concentration measures.
export function worldInfluenceConcentration(domains){if(domains.length!==6)throw new RangeError('six domains');return domains.map(importConcentration)}
// §56: domestic resource burden.
export function externalCapacity(base,burden){return nonnegative(base,'capacity')*(1-fraction(burden,'burden'))}
// §61: constant structural target and event-rate forcing, bounded at end.
export function diplomaticRelationAfter(current,target,alpha,eventRate,years,min,max){[current,target,eventRate,min,max].forEach(v=>finite(v,'axis'));if(min>=max||current<min||current>max||target<min||target>max)throw new RangeError('bounds');nonnegative(alpha,'alpha');nonnegative(years,'years');const step=alpha===0?years:-Math.expm1(-alpha*years)/alpha;return Math.max(min,Math.min(max,finite(current*Math.exp(-alpha*years)+alpha*target*step+eventRate*step,'relation')))}

// §§9–10: candidate bounded memory reactivation and current influence, not history deletion.
export function reactivateDiplomaticMemory(current,activation){fraction(current/100,'memory');return current+(100-current)*fraction(activation,'activation')}
export function reconciledMemoryInfluence(memory,reconciliation){fraction(memory/100,'memory');return memory*(1-fraction(reconciliation,'reconciliation'))}
// §§35–36: candidate physical supply accounting, common quantity and period.
export function sanctionSupplyBalance(imports,restriction,replacement){nonnegative(imports,'imports');nonnegative(replacement,'replacement');const blocked=imports*fraction(restriction,'restriction');const substituted=Math.min(blocked,replacement);return {blocked,substituted,unmet:blocked-substituted,exporterLostVolume:blocked}}
 // §49: independent support effects.
export function foreignSupportProfile(capability,dependency,autonomy){return {capability:fraction(capability,'capability'),dependency:fraction(dependency,'dependency'),autonomy:fraction(autonomy,'autonomy')}}
// §44: independent norm dimensions.
export function internationalNormProfile(existence,binding,compliance){return {existence:fraction(existence,'existence'),binding:fraction(binding,'binding'),compliance:fraction(compliance,'compliance')}}
// §40: candidate negotiation power with explicit weights.
export function negotiationPower(values,weights){if(values.length!==7||weights.length!==7)throw new RangeError('seven axes');weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'axis')*weights[i],0)}

// Candidate domestic support aggregation: mutually exclusive population groups.
export function domesticDiplomaticSupport(populations,support){sameLength(populations,support);const total=finite(populations.reduce((s,v)=>s+nonnegative(v,'population'),0),'population');support.forEach(v=>fraction(v,'support'));return total===0?null:populations.reduce((s,v,i)=>s+v/total*support[i],0)}
// Candidate crisis exposure, independent channels; not an intervention decision.
export function crisisExposure(intensity,links){fraction(intensity,'intensity');if(links.length!==4)throw new RangeError('four channels');return links.map(v=>intensity*fraction(v,'link'))}
// Government and civilian relations are independently supplied signed scores.
export function civilianDiplomaticProfile(government,channels){finite(government,'government');if(Math.abs(government)>100||channels.length!==6)throw new RangeError('profile');return {government,channels:channels.map(v=>{finite(v,'channel');if(Math.abs(v)>100)throw new RangeError('channel');return v})}}
// Candidate policy inertia, no mutation of treaty or debt records.
export function diplomaticPolicyAfter(current,target,halfLife,years){fraction(current,'current');fraction(target,'target');if(nonnegative(halfLife,'half-life')===0)throw new RangeError('half-life');nonnegative(years,'years');return current+(target-current)*(-Math.expm1(-Math.LN2*years/halfLife))}
// Actual and estimated threat remain independent.
export function threatInformation(actual,estimated){return {actual:fraction(actual,'actual'),estimated:fraction(estimated,'estimated'),error:estimated-actual}}
