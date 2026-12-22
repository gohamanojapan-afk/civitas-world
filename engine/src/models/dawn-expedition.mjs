import {count,nonnegative,fraction} from './numeric.mjs'
export function tripBudget({distanceKm,people,huntHours, speed=4,carryKg=25,rationKcal=2200,rationKcalPerKg=4000}){
 nonnegative(distanceKm,'distance');count(people,'people');count(huntHours,'hunt hours');nonnegative(speed,'speed');nonnegative(carryKg,'carry');nonnegative(rationKcal,'ration');nonnegative(rationKcalPerKg,'ration density')
 if(!people||!speed||!rationKcalPerKg)throw Error('invalid trip')
 const oneWayHours=Math.ceil(distanceKm/speed),travelHours=2*oneWayHours*people,totalHours=travelHours+huntHours,days=Math.max(1,Math.ceil(totalHours/people/6)),ration=days*people*rationKcal
 return {oneWayHours,travelHours,totalHours,days,rationKcal:ration,capacityKg:people*carryKg,rationKg:ration/rationKcalPerKg,returnDays:Math.ceil(oneWayHours/6)}
}
export function returnCargo({kg,kcalPerKg,capacityKg,returnDays,spoilage=.25}){
 nonnegative(kg,'kg');nonnegative(kcalPerKg,'energy');nonnegative(capacityKg,'capacity');count(returnDays,'days');fraction(spoilage,'spoilage')
 const loadedKg=Math.min(kg,capacityKg),discardedKg=kg-loadedKg,deliveredKg=loadedKg*(1-spoilage)**returnDays,spoiledKg=loadedKg-deliveredKg
 return {kg,loadedKg,discardedKg,spoiledKg,deliveredKg,deliveredKcal:deliveredKg*kcalPerKg}
}
