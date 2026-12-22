import {count,nonnegative,fraction} from './numeric.mjs'
// Provisional encounter coefficients per animal/km² per exposed worker-hour.
export const wildlifeRisk=Object.freeze([
 Object.freeze({id:'hare',contact:0,injury:0,fatal:0}),
 Object.freeze({id:'gazelle',contact:.000002,injury:.08,fatal:.005}),
 Object.freeze({id:'wild-bovid',contact:.00002,injury:.25,fatal:.025}),
 Object.freeze({id:'fox-type',contact:.0001,injury:.1,fatal:.005}),
 Object.freeze({id:'lion-type',contact:.004,injury:.45,fatal:.15})
])
// Competing risks: at most one disabling event per exposed worker per quarter.
export function wildlifeCasualties({animals,areaKm2,workers,exposedHours,hoursPerWorker=540,injuryLostHours=120,protection=0,random}){
 count(workers,'workers');count(exposedHours,'exposure');count(hoursPerWorker,'worker hours');count(injuryLostHours,'injury hours');nonnegative(areaKm2,'area')
 if(animals.length!==wildlifeRisk.length||exposedHours>workers*hoursPerWorker||typeof random!=='function')throw Error('invalid exposure')
 animals.forEach(n=>count(n,'animals'))
 fraction(protection,'protection')
 const rates=wildlifeRisk.map((g,i)=>areaKm2?animals[i]/areaKm2*g.contact*(1-protection):0)
 const rate=rates.reduce((a,b)=>a+b,0),expectedContacts=rate*exposedHours
 const hazard=workers?expectedContacts/workers:0
 const disabling=rates.reduce((n,x,i)=>n+x*(wildlifeRisk[i].injury+wildlifeRisk[i].fatal),0)
 const fatal=rates.reduce((n,x,i)=>n+x*wildlifeRisk[i].fatal,0)
 const probability=rate?-Math.expm1(-hazard*disabling/rate):0
 const fatalShare=disabling?fatal/disabling:0
 let injured=0,deaths=0
 if(probability>0)for(let i=0;i<workers;i++){
  const u=fraction(random(),'random')
  if(u<probability){if(fraction(random(),'random')<fatalShare)deaths++;else injured++}
 }
 // Loss is charged to NEXT quarter, not retroactively to completed work.
 const lostHours=injured*Math.min(injuryLostHours,hoursPerWorker)
 return {expectedContacts,expectedInjuries:workers*probability*(1-fatalShare),expectedDeaths:workers*probability*fatalShare,injured,deaths,lostHours,survivingWorkers:workers-deaths}
}
