import {nonnegative,fraction,count} from './numeric.mjs'
export const fishDefaults=Object.freeze({waterAreaFraction:.05,capacityKgPerKm2:2000,birth:.45,death:.12,catchKgPerHour:1.2,kcalPerKg:1000})
export function fishCapacity(p,c=fishDefaults){
 return p.kind==='river-bank'&&(p.river||p.lake)?nonnegative(p.areaKm2,'area')*fraction(c.waterAreaFraction,'water fraction')*nonnegative(c.capacityKgPerKm2,'density'):0
}
export function fishQuarter(stock,capacity,c=fishDefaults){
 nonnegative(stock,'stock');nonnegative(capacity,'capacity')
 if(stock>capacity)throw RangeError('stock exceeds capacity')
 const deaths=stock*fraction(c.death,'death'),survivors=stock-deaths
 const births=capacity?Math.min(capacity-survivors,survivors*fraction(c.birth,'birth')*(1-survivors/capacity)):0
 return {stock:survivors+births,births,deaths}
}
export function fishCatch(stock,capacity,hours,c=fishDefaults){
 nonnegative(stock,'stock');nonnegative(capacity,'capacity');count(hours,'hours')
 if(stock>capacity)throw RangeError('stock exceeds capacity')
 return capacity?Math.min(stock,hours*nonnegative(c.catchKgPerHour,'catch rate')*stock/capacity):0
}
