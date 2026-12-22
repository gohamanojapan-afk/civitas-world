// DC003–004 numerical kernels. Food is kg dry plant matter or edible carcass
// mass in the respective pool, never interchangeable. Individuals are integers.
import {count,nonnegative,fraction} from './numeric.mjs'
export function shareResource(available,demands){
 nonnegative(available,'available resource')
 for(const n of demands)nonnegative(n,'resource demand')
 const wanted=demands.reduce((a,b)=>a+b,0)
 if(!Number.isFinite(wanted))throw RangeError('resource demand overflow')
 const ratio=wanted?Math.min(1,available/wanted):0
 return demands.map(n=>n*ratio)
}
export function replenishBiomass(stock,capacity,rate){
 nonnegative(stock,'plant stock');nonnegative(capacity,'plant capacity');fraction(rate,'regeneration fraction')
 if(stock>capacity)throw RangeError('plant stock exceeds capacity')
 return (capacity-stock)*rate
}
export function integerExpectation(expected,draw){
 nonnegative(expected,'expected count');fraction(draw,'deterministic draw')
 return count(Math.floor(expected)+(draw<expected%1?1:0),'realized count')
}
export function populationAfterEcology({opening,births,naturalDeaths,stressDeaths,predated}){
 for(const [k,n] of Object.entries({opening,births,naturalDeaths,stressDeaths,predated}))count(n,k)
 if(naturalDeaths+stressDeaths+predated>opening)throw RangeError('animal deaths exceed opening')
 return count(opening-naturalDeaths-stressDeaths-predated+births,'closing animals')
}
