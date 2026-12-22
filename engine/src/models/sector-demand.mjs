// Integer inventory target gap. A production lot must be fully demanded,
// so a fractional residual is left for small lots / existing-stock trade.
import {count} from './numeric.mjs'
export function inventoryDemand({targetUnits,openingUnits,availableExistingUnits=0}){
 for(const [k,v] of Object.entries({targetUnits,openingUnits,availableExistingUnits}))count(v,k)
 const gap=Math.max(0,targetUnits-openingUnits)
 return {gap,newProductionGap:Math.max(0,gap-availableExistingUnits)}
}
export function demandedWholeLots(units,unitsPerLot){
 count(units,'demand units');if(!count(unitsPerLot,'units per lot'))throw RangeError('positive lot size')
 return Math.floor(units/unitsPerLot)
}
