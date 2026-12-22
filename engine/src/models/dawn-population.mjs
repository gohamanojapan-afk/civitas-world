import {count,nonnegative,fraction} from './numeric.mjs'
export const populationDefaults=Object.freeze({birth:.01,naturalDeath:.006,maxHungerDeath:.15,recovery:.75,workerFraction:.6,quarterHours:540,injuryHours:120})
export function populationQuarter({population,injured=0,wildlifeDeaths=0,newInjuries=0,requiredKcal,consumedKcal,random,parameters=populationDefaults}){
 for(const [n,v] of Object.entries({population,injured,wildlifeDeaths,newInjuries}))count(v,n)
 if(injured>population||wildlifeDeaths+newInjuries>population||typeof random!=='function')throw Error('invalid population')
 nonnegative(requiredKcal,'need');nonnegative(consumedKcal,'consumed');if(consumedKcal>requiredKcal+1e-7||(!requiredKcal&&population))throw Error('invalid consumption')
 const p=parameters;for(const k of ['birth','naturalDeath','maxHungerDeath','recovery','workerFraction'])fraction(p[k],k);count(p.quarterHours,'hours');count(p.injuryHours,'injury hours')
 const coverage=requiredKcal?Math.min(1,consumedKcal/requiredKcal):1
 const draw=prob=>fraction(random(),'random')<prob
 let naturalDeaths=0,hungerDeaths=0,recovered=0,births=0,closingInjured=0
 const survivors=population-wildlifeDeaths
 // Aggregate approximation: wildlife deaths remove existing injured first only if necessary.
 const oldInjured=Math.min(injured,survivors-newInjuries)
 for(let i=0;i<survivors;i++){
  const old=i<oldInjured, fresh=i>=oldInjured&&i<oldInjured+newInjuries
  if(draw(p.naturalDeath)){naturalDeaths++;continue}
  if(draw(p.maxHungerDeath*(1-coverage)**2)){hungerDeaths++;continue}
  if(old){if(draw(p.recovery*coverage))recovered++;else closingInjured++}
  if(fresh)closingInjured++
  if(draw(p.birth*coverage**2))births++
 }
 const closingPopulation=survivors-naturalDeaths-hungerDeaths+births
 const workers=Math.floor(closingPopulation*p.workerFraction),lostHours=Math.min(workers,closingInjured)*Math.min(p.injuryHours,p.quarterHours)
 return {population,coverage,wildlifeDeaths,naturalDeaths,hungerDeaths,births,recovered,closingPopulation,closingInjured,workers,lostHours,workerHours:workers*p.quarterHours-lostHours}
}
