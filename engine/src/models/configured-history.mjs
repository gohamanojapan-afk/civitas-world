import {sm18ParameterValues} from './sm18-parameters.mjs'
import {legacyConditionAfter,continuousConditionDuration,historicalAxisChanges} from './sm18.mjs'
import {count,fraction,nonnegative} from './numeric.mjs'
function positive(n){count(n,'duration');if(!n)throw new RangeError('positive duration required');return n}
// SM18 §§11–14,35: caller owns evaluated scores and thresholds.
// Separate golden and dark predicates; no historical event is written here.
export function configuredHistoricalLegacy(input,overrides={}){
 const p=sm18ParameterValues(overrides)
 if(!['golden','dark'].includes(input.kind))throw new RangeError('invalid legacy kind')
 const enter=fraction(input.enter,'enter')
 const exit=enter*fraction(p.legacyReleaseRatio,'release ratio')
 return legacyConditionAfter(input.active,input.duration,input.score,enter,exit,positive(input.kind==='golden'?p.goldenAgeDuration:p.darkAgeDuration),input.years)
}
export function configuredPeaceDuration(input,overrides={}){
 const required=positive(sm18ParameterValues(overrides).peaceDuration)
 const duration=continuousConditionDuration(input.previous,input.satisfied,input.years)
 return {duration,eligible:input.satisfied&&duration>=required}
}
// §15: rolling comparison of observed axes; no automatic era naming.
export function configuredEraWindow(history,overrides={}){
 const window=positive(sm18ParameterValues(overrides).eraWindow)
 if(!Array.isArray(history))throw new RangeError('history required')
 history.forEach((h,i)=>{count(h.year,'year');if(i&&h.year!==history[i-1].year+1)throw new RangeError('nonconsecutive years');if(!Array.isArray(h.axes)||!h.axes.length)throw new RangeError('axes required');h.axes.forEach(v=>nonnegative(v,'axis'))})
 if(history.length<window+1)return null
 const opening=history[history.length-window-1],closing=history.at(-1)
 if(history.some(h=>h.axes.length!==closing.axes.length))throw new RangeError('unaligned axes')
 return {from:opening.year,to:closing.year,changes:historicalAxisChanges(opening.axes,closing.axes)}
}
// §35: anchored to explicit previous evaluation year, not a fixed calendar epoch.
export function configuredHistoricalEvaluationDue(input,overrides={}){
 const interval=positive(sm18ParameterValues(overrides).evaluationInterval)
 count(input.lastYear,'last evaluation');count(input.year,'year')
 if(input.year<input.lastYear)throw new RangeError('time reversal')
 return {due:input.year-input.lastYear>=interval,interval}
}
