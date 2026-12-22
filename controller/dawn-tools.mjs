import {craftTools,useTools} from '../engine/src/models/dawn-tools.mjs'
import {huntYield} from '../engine/src/models/dawn-human-harvest.mjs'
import {fishCatch} from '../engine/src/models/dawn-fish.mjs'
export function craftAtSite({site,hours,requests}){
 const result=craftTools({materials:site.inventory.materials,tools:site.tools,hours,requests})
 return {...result,site:{...site,tools:result.tools,inventory:{...site.inventory,materials:result.materials}}}
}
// Detached activity comparison; actual stock and physical hours are explicit.
export function equippedActivity({tools,id,hours,workers,stock,capacity,areaKm2,hunt,fishParameters}){
 const use=useTools({tools,id,hours,workers})
 let yieldAmount,baseline
 if(id==='bow'){baseline=huntYield({...hunt,stock,areaKm2,hours});yieldAmount=huntYield({...hunt,stock,areaKm2,hours:Math.floor(use.effectiveHours)})}
 else if(id==='hook'){baseline=fishCatch(stock,capacity,hours,fishParameters);yieldAmount=fishCatch(stock,capacity,Math.floor(use.effectiveHours),fishParameters)}
 else if(id==='bag'){baseline=workers*25;yieldAmount=baseline*use.multiplier}
 else {baseline=hours;yieldAmount=use.effectiveHours}
 return {...use,baseline,yieldAmount}
}
