// SM-10 §1. Returns the emergence rate, without drawing an event.
import { finite, nonnegative } from './numeric.mjs'

export function notablePersonRate(population, baseRate, environment) {
  return finite(nonnegative(population, 'population') * nonnegative(baseRate, 'base rate') *
    nonnegative(environment, 'environment'), 'emergence rate')
}

import {fraction} from './numeric.mjs'
import {hazardProbability} from './sm01.mjs'
// §§3–4: independent 0–100 profiles.
export function personProfile(abilities,traits){for(const v of [abilities,traits]){if(v.length!==8)throw new RangeError('eight axes');v.forEach(x=>fraction(x/100,'axis'))}return {abilities:[...abilities],traits:[...traits]}}
function approach(current,gain,loss,years){fraction(current,'current');nonnegative(years,'years');const k=finite(gain+loss,'rate');return k===0?current:current+(gain/k-current)*(-Math.expm1(-k*years))}
// §5: exact solution under constant education, experience and loss.
export function abilityAfter(current,E,X,alpha,beta,delta,years){fraction(E,'education');fraction(X,'experience');return approach(current,finite(nonnegative(alpha,'alpha')*E+nonnegative(beta,'beta')*X,'gain'),nonnegative(delta,'loss'),years)}
// §6: reuse common hazard kernel.
export function personDeathProbability(hazard,years){return hazardProbability(hazard,years)}
// §7: perceived benefits, not omniscient world state.
export function personPolicyUtility(benefits,weights,cost,risk){if(!benefits.length||benefits.length!==weights.length)throw new RangeError('axis count');return finite(benefits.reduce((s,v,i)=>s+finite(v,'benefit')*nonnegative(weights[i],'weight'),0)-nonnegative(cost,'cost')-nonnegative(risk,'risk'),'utility')}
// §16: exact solution of dynasty memory equation.
export function dynastyMemoryAfter(current,reactivation,alpha,delta,years){fraction(reactivation,'reactivation');return approach(current,nonnegative(alpha,'alpha')*reactivation,nonnegative(delta,'delta'),years)}
