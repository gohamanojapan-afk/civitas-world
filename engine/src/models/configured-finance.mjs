import {sm06ParameterValues} from './sm06-parameters.mjs'
import {currencyTrustTarget,internationalCurrencyScore,monetaryAdjustment,discountedCashFlows,delayedPolicySignal} from './sm06.mjs'
import {count,fraction} from './numeric.mjs'
function enabled(value){if(typeof value!=='boolean')throw new RangeError('explicit institutional eligibility required');return value}
// SM06 §§4–6,69–71,90. Trust weights are not fixed by the source;
// the international currency eight-axis weights are explicit provisional values.
export function configuredCurrencyTrust(input,overrides={}){
 if(!enabled(input.eligible))return null
 const p=sm06ParameterValues(overrides)
 const target=currencyTrustTarget(input.scores,input.weights)
 return {target,value:monetaryAdjustment(input.current,target,input.years,p.currencyTrustHalfLife)}
}
export function configuredInternationalCurrencyInfluence(input,overrides={}){
 if(!enabled(input.eligible))return null
 const p=sm06ParameterValues(overrides)
 const target=internationalCurrencyScore(input.scores,[p.internationalTrustWeight,p.tradeUseWeight,p.financialLiquidityWeight,p.purchasingStabilityWeight,p.settlementNetworkWeight,p.propertyRightsWeight,p.safeAssetWeight,p.politicalInfluenceWeight])
 return {target,value:monetaryAdjustment(input.current,target,input.years,p.internationalCurrencyHalfLife)}
}
// SM06 §§48–49,90. Terminal value must refer to the selected terminal year.
// A forecast is not a market-price order.
export function configuredEnterpriseValuation(input,overrides={}){
 if(!enabled(input.eligible))return null
 const horizon=count(sm06ParameterValues(overrides).valuationHorizon,'valuation horizon')
 if(!horizon)throw new RangeError('positive horizon required')
 if(!Array.isArray(input.flows)||input.flows.length!==horizon||input.terminalYear!==horizon)throw new RangeError('forecast and terminal horizon mismatch')
 return discountedCashFlows(input.flows,input.terminalValue,input.rate)
}
// SM06 §§25–28,90. Quarterly series; caller selects the delay within
// the configured candidate interval. No modern policy before eligibility.
export function configuredMonetaryTransmission(input,overrides={}){
 if(!enabled(input.eligible))return null
 const p=sm06ParameterValues(overrides)
 const low=count(p.policyDelayLow,'minimum delay'),high=count(p.policyDelayHigh,'maximum delay'),delay=count(input.delay,'delay')
 if(delay<low||delay>high)throw new RangeError('delay outside configured candidate interval')
 if(!Array.isArray(input.history))throw new RangeError('quarterly history required')
 input.history.forEach((h,i)=>{count(h.quarter,'quarter');if(i&&h.quarter!==input.history[i-1].quarter+1)throw new RangeError('nonconsecutive quarters')})
 return delayedPolicySignal(input.history.map(h=>h.signal),delay)
}
// SM06 §§86–87,90. Finance alone; threshold is explicitly supplied.
// No automatic war, sovereignty change, or historical-event creation.
export function configuredFinancialHegemony(history,policy,overrides={}){
 if(!enabled(policy.eligible))return null
 const requiredYears=count(sm06ParameterValues(overrides).hegemonyPersistence,'persistence')
 if(!requiredYears)throw new RangeError('positive persistence required')
 fraction(policy.minimum,'minimum financial influence')
 if(typeof policy.subjectId!=='string'||!policy.subjectId||!Array.isArray(history))throw new RangeError('subject and history required')
 history.forEach((h,i)=>{count(h.year,'year');fraction(h.financialInfluence,'financial influence');if(h.subjectId!==policy.subjectId||(i&&h.year!==history[i-1].year+1))throw new RangeError('inconsistent financial history')})
 let samples=0
 for(let i=history.length-1;i>=0&&history[i].financialInfluence>=policy.minimum;i--)samples++
 const persistentYears=Math.max(0,samples-1)
 return {persistentYears,requiredYears,eligible:persistentYears>=requiredYears}
}
