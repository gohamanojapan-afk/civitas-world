import {finite,nonnegative,fraction,count} from './numeric.mjs'
export function industryDeclineProfile(demand,obsolescence,capitalFlight,supplyDisruption){
 return Object.fromEntries(Object.entries({demand,obsolescence,capitalFlight,supplyDisruption}).map(([k,v])=>[k,fraction(v,k)]))
}
export function regionalSpecialization(regional,world){
 for(const a of [regional,world]){if(!a.length||a.length!==regional.length)throw new RangeError('dimensions');a.forEach(v=>nonnegative(v,'output'))}
 const r=finite(regional.reduce((a,b)=>a+b,0),'regional total'),w=finite(world.reduce((a,b)=>a+b,0),'world total')
 return regional.map((v,i)=>r===0||w===0||world[i]===0?null:finite((v/r)/(world[i]/w),'location quotient'))
}
export function economicUpdateCadence(previous,current,annualReorganization=false,annualDepreciation=false){
 count(previous,'previous');count(current,'current');if(current<previous)throw new RangeError('time reversal')
 const due=n=>Math.floor(current/n)-Math.floor(previous/n)
 return {production:due(1),market:due(1),logistics:due(1),employment:due(3),investment:due(3),reorganization:due(annualReorganization?12:3),depreciation:due(annualDepreciation?12:3),urbanFunctions:due(12),metropolitan:due(12),industrialChange:due(12)}
}
