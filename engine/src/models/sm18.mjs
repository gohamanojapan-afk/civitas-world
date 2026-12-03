// SM-18 §4. Six event dimensions with caller-supplied weights.
import { finite, nonnegative, sameLength } from './numeric.mjs'

export function newsSignificance(dimensions, weights) {
  sameLength(dimensions, weights)
  if (dimensions.length !== 6) throw new RangeError('six news dimensions required')
  return finite(dimensions.reduce((score, value, i) =>
    score + nonnegative(value, 'dimension') * nonnegative(weights[i], 'weight'), 0), 'news score')
}

import {fraction} from './numeric.mjs'
// §7 normalized five-axis retrospective assessment.
export function historicalSignificance(values,weights){sameLength(values,weights);if(values.length!==5)throw new RangeError('five axes');weights.forEach(w=>fraction(w,'weight'));if(Math.abs(weights.reduce((s,w)=>s+w,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>s+fraction(v,'axis')*weights[i],0)}
// §5 four independent scopes.
export function newsScopeProfile(world,nation,region,civilization){return {world:fraction(world,'world'),nation:fraction(nation,'nation'),region:fraction(region,'region'),civilization:fraction(civilization,'civilization')}}
// §8 independent perspectives, not a consensus.
export function historicalEvaluationProfile(values){if(values.length!==5)throw new RangeError('five perspectives');return values.map(v=>fraction(v,'evaluation'))}
// §7 candidate conservative deduplication: maximum contribution per event ID.
export function uniqueCausalContribution(entries){const scores=new Map();for(const e of entries){if(typeof e.id!=='string'||!e.id)throw new RangeError('event ID');const v=fraction(e.significance,'significance')*fraction(e.contribution,'contribution');scores.set(e.id,Math.max(scores.get(e.id)??0,v))}return finite([...scores.values()].reduce((s,v)=>s+v,0),'causal contribution')}
// §13 weighted geometric index, zero-weight dimensions ignored.
export function civilizationProsperity(values,weights){sameLength(values,weights);if(values.length!==8)throw new RangeError('eight axes');values.forEach(v=>fraction(v,'capacity'));weights.forEach(w=>fraction(w,'weight'));if(Math.abs(weights.reduce((s,w)=>s+w,0)-1)>1e-12)throw new RangeError('weight sum');return values.reduce((s,v,i)=>weights[i]===0?s:s*Math.pow(v,weights[i]),1)}
// §10 duration of continuously satisfied conditions; no event emission.
export function continuousConditionDuration(previous,satisfied,years){nonnegative(previous,'duration');nonnegative(years,'years');if(typeof satisfied!=='boolean')throw new TypeError('condition');return satisfied?finite(previous+years,'duration'):0}

// §17 exact solution for constant reactivation rate; no fixed stock cap.
export function historicalMemoryAfter(memory,decay,reactivation,years){[memory,decay,reactivation,years].forEach(v=>nonnegative(v,'memory input'));return finite(decay===0?memory+reactivation*years:memory*Math.exp(-decay*years)+reactivation*(-Math.expm1(-decay*years))/decay,'memory')}
// §11 candidate state transition; permanent records belong to chronicle.
export function legacyConditionAfter(active,duration,score,enter,exit,required,years){if(typeof active!=='boolean')throw new TypeError('active');[score,enter,exit].forEach(v=>fraction(v,'score'));[duration,required,years].forEach(v=>nonnegative(v,'duration'));if(exit>=enter)throw new RangeError('threshold order');if(active)return {active:score>exit,duration:0,eligible:false};const next=continuousConditionDuration(duration,score>=enter,years);const eligible=score>=enter&&next>=required;return {active:eligible,duration:eligible?0:next,eligible}}
// §14 candidate count of impaired capacities; thresholds external.
export function impairedCivilizationAxes(values,thresholds){sameLength(values,thresholds);if(values.length!==8)throw new RangeError('eight axes');return values.map((v,i)=>fraction(v,'capacity')<fraction(thresholds[i],'threshold')).filter(Boolean).length}
// §21 magnitude and moral assessment remain separate.
export function personHistoricalProfile(impacts,assessment){if(impacts.length!==8)throw new RangeError('eight axes');finite(assessment,'assessment');if(Math.abs(assessment)>1)throw new RangeError('assessment range');return {impacts:impacts.map(v=>fraction(v,'impact')),assessment}}
// §18 reconciliation changes memory intensity, not event facts.
export function reconciledHistoricalMemory(gratitude,grievance,reconciliation){return {gratitude:nonnegative(gratitude,'gratitude'),grievance:nonnegative(grievance,'grievance')*(1-fraction(reconciliation,'reconciliation'))}}

// §3 validate explicit causal edges; temporal precedence alone never creates edges.
export function validateHistoricalGraph(events,edges){const nodes=new Map();for(const e of events){if(typeof e.id!=='string'||!e.id||nodes.has(e.id))throw new RangeError('event ID');nodes.set(e.id,finite(e.time,'time'))}const adj=new Map([...nodes.keys()].map(k=>[k,[]]));const degree=new Map([...nodes.keys()].map(k=>[k,0]));for(const e of edges){if(!nodes.has(e.from)||!nodes.has(e.to)||nodes.get(e.from)>nodes.get(e.to))throw new RangeError('invalid temporal edge');if(!['direct','promoting','background','inhibiting'].includes(e.kind))throw new RangeError('edge kind');adj.get(e.from).push(e.to);degree.set(e.to,degree.get(e.to)+1)}const q=[...degree].filter(([k,v])=>v===0).map(([k])=>k);for(let i=0;i<q.length;i++)for(const k of adj.get(q[i])){degree.set(k,degree.get(k)-1);if(degree.get(k)===0)q.push(k)}if(q.length!==nodes.size)throw new RangeError('causal cycle');return q}
// §10 distinct persons within externally selected time window.
export function uniqueMigrants(ids){for(const id of ids)if(typeof id!=='string'||!id)throw new RangeError('person ID');return new Set(ids).size}
// §15 signed changes only; era naming and thresholds belong to other layers.
export function historicalAxisChanges(before,after){sameLength(before,after);return before.map((v,i)=>finite(finite(after[i],'after')-finite(v,'before'),'change'))}
// §29 strict record improvement; ties retain incumbent.
export function historicalRecordImproved(previous,current,direction){finite(current,'current');if(direction!=='max'&&direction!=='min')throw new RangeError('direction');if(previous===null)return true;finite(previous,'previous');return direction==='max'?current>previous:current<previous}
