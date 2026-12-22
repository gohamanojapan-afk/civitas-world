import {count,nonnegative,fraction} from './numeric.mjs'
// Density-limited expected harvest, deterministic whole animals; no minimum catch.
export function huntYield({stock,areaKm2,hours,searchKm2PerHour,success,maxFraction}){
 count(stock,'stock');count(hours,'hours');nonnegative(areaKm2,'area');nonnegative(searchKm2PerHour,'search');fraction(success,'success');fraction(maxFraction,'cap')
 if(!areaKm2)return 0
 return Math.min(stock,Math.floor(stock*maxFraction),Math.floor(stock*(-Math.expm1(-hours*searchKm2PerHour*success/areaKm2))))
}
export function gatherYield({stockKg,hours,edibleFraction,kgPerHour}){
 nonnegative(stockKg,'stock');count(hours,'hours');fraction(edibleFraction,'edible fraction');nonnegative(kgPerHour,'rate')
 return Math.min(stockKg*edibleFraction,hours*kgPerHour)
}
