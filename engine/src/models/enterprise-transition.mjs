import {technologyLayers} from './sm15.mjs'
import {fraction,nonnegative,finite} from './numeric.mjs'
export function industrialTechnologyCapacity(design,condition,utilization,compatibility,layers){
 const technology=technologyLayers(layers.knowledge,layers.application,layers.production,layers.adoption)
 return {technology,capacity:finite(nonnegative(design,'design')*fraction(condition,'condition')*fraction(utilization,'utilization')*fraction(compatibility,'compatibility')*technology.production,'capacity')}
}
// Partition additive stocks without changing ownership or committing state.
export function enterpriseReorganization(before,after){
 const totals=rows=>{const sums=new Map();for(const row of rows)for(const [k,v] of Object.entries(row)){if(typeof v!=='bigint'||v<0n)throw new RangeError('invalid stock');sums.set(k,(sums.get(k)??0n)+v)}return sums}
 const a=totals(before),b=totals(after)
 return [...new Set([...a.keys(),...b.keys()])].every(k=>(a.get(k)??0n)===(b.get(k)??0n))
}
export function localEconomicBalance(production,imports,consumption,exports,loss){
 for(const v of [production,imports,consumption,exports,loss])nonnegative(v,'flow')
 return finite(production+imports-consumption-exports-loss,'net stock change')
}
