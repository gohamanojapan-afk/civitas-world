// Integrated 269 groundwork: pure planning, not yet connected to the ledger.
// Prices are finished goods per baseLot kcal; money is integer scaled goods.
import {count} from '../engine/src/models/numeric.mjs'
function positive(n,k){if(!Number.isFinite(n)||n<=0)throw RangeError(k);return n}
export function planMerchantProcurement({surplus,capital,reserve,capacity,occupied,handling,quote,expectedQuote,lossRate,scale,baseLot}){
 for(const [k,n] of Object.entries({surplus,capital,reserve,capacity,occupied,handling,scale,baseLot}))count(n,k)
 positive(scale,'scale');positive(baseLot,'baseLot');positive(quote,'quote');positive(expectedQuote,'expectedQuote')
 if(!Number.isFinite(lossRate)||lossRate<0||lossRate>1||occupied>capacity)throw RangeError('inventory constraints')
 const unit=quote*scale/baseLot
 const budget=Math.max(0,capital-reserve)
 let quantity=Math.min(surplus,capacity-occupied,handling,Math.floor(budget/unit))
 if(expectedQuote*(1-lossRate)<=quote)quantity=0
 let payment=Math.ceil(quantity*unit)
 if(payment>budget||!payment){quantity=0;payment=0}
 return {quantity,payment,capitalAfter:capital-payment,occupiedAfter:occupied+quantity}
}
export function planMerchantSale({inventory,demand,buyerCash,handling,quote,scale,baseLot}){
 for(const [k,n] of Object.entries({inventory,demand,buyerCash,handling,scale,baseLot}))count(n,k)
 positive(scale,'scale');positive(baseLot,'baseLot');positive(quote,'quote')
 const unit=quote*scale/baseLot
 let quantity=Math.min(inventory,demand,handling,Math.floor(buyerCash/unit))
 let payment=Math.ceil(quantity*unit)
 if(payment>buyerCash||!payment){quantity=0;payment=0}
 return {quantity,payment,inventoryAfter:inventory-quantity,buyerCashAfter:buyerCash-payment}
}
