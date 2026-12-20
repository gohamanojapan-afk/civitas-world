// Integrated 240: fixed-point finished-goods ledger, no new purchasing power.
// Ore, wood, food, population and recipe batch counts retain their old units.
export function goodsScale(world){
 const n=world.prototypeGoodsScale??1
 if(n!==1&&n!==100)throw RangeError('finished goods denomination')
 return n
}
export const goodsCurrencyUnit=world=>goodsScale(world)===1?'existing-goods-item':'existing-goods-centiunit'
