// Experimental stock registration before ledger construction.
// Not yet wired into annual world state or food classification.
import {count} from '../engine/src/models/numeric.mjs'
export const merchantFoodId=id=>'merchant-food:'+id
export const merchantClearingId=id=>'merchant-clearing:'+id
export function registerMerchantStock(snapshot,tileIds){
 const food=new Map(snapshot.food),inTransit=new Map(snapshot.inTransit)
 for(const id of tileIds){
  if(typeof id!=='string'||!id)throw TypeError('tile identifier')
  const stock=merchantFoodId(id),clearing=merchantClearingId(id)
  if(food.has(stock)!==inTransit.has(clearing))throw RangeError('partial merchant registration')
  if(!food.has(stock)){food.set(stock,0);inTransit.set(clearing,0)}
  count(food.get(stock),'merchant stock')
  if(inTransit.get(clearing)!==0)throw RangeError('merchant clearing must be empty')
 }
 return {...snapshot,food,inTransit}
}
export function planMerchantSpoilage({tileId,stock,lossRate}){
 if(typeof tileId!=='string'||!tileId)throw TypeError('tile identifier')
 count(stock,'merchant stock')
 if(!Number.isFinite(lossRate)||lossRate<0||lossRate>1)throw RangeError('merchant spoilage rate')
 const discarded=Math.floor(stock*lossRate)
 return {opening:stock,discarded,remaining:stock-discarded,operations:discarded?[{kind:'discardFood',source:merchantFoodId(tileId),amount:discarded}]:[]}
}
