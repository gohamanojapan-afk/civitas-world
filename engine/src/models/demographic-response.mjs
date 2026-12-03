import {nonnegative,finite,fraction} from './numeric.mjs'
import {relaxToward} from './sm01.mjs'
export function demographicRatesAfter(birth,death,targetBirth,targetDeath,years,birthTau,deathTau){
 for(const v of [birth,death,targetBirth,targetDeath,years])nonnegative(v,'rate or duration')
 return {birth:relaxToward(birth,targetBirth,years,birthTau),death:relaxToward(death,targetDeath,years,deathTau)}
}
export function capacityProfile(food,housing,water,medical,employment,logistics){
 return Object.fromEntries(Object.entries({food,housing,water,medical,employment,logistics}).map(([k,v])=>[k,nonnegative(v,k)]))
}
// Separate pressure signals; no population truncation or forced migration.
export function capacityShortfalls(population,capacities){
 nonnegative(population,'population')
 return Object.fromEntries(Object.entries(capacities).map(([k,v])=>[k,Math.max(0,population-nonnegative(v,k))]))
}
// Candidate retained capacity from independently supplied survival fractions.
export function retainedCapacity(capacities,retention){
 return Object.fromEntries(Object.entries(capacities).map(([k,v])=>[k,finite(nonnegative(v,k)*fraction(retention[k],k),'retained capacity')]))
}
