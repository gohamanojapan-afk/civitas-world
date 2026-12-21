import {planMerchantSpoilage} from './prototype-merchant-stock.mjs'
import {planMerchantSale} from './prototype-merchant-inventory.mjs'
import {forecastMerchantQuote} from './prototype-merchant-forecast.mjs'
import {planBudgetedMerchantProcurement} from './prototype-merchant-budget.mjs'

// Opening and harvest are deliberately separate: harvest must use actual
// post-settlement balances, not hypothetical opening-sale proceeds.
export function planMerchantOpening({tileId,stock,lossRate,demand,buyerCash,handling,quote,scale,baseLot}){
 const spoilage=planMerchantSpoilage({tileId,stock,lossRate})
 const sale=planMerchantSale({inventory:spoilage.remaining,demand,buyerCash,handling,quote,scale,baseLot})
 return {spoilage,sale,projectedRemaining:sale.inventoryAfter}
}
export function planMerchantHarvest({forecast={},...input}){
 const expectation=forecastMerchantQuote({...forecast,currentQuote:input.quote})
 const procurement=planBudgetedMerchantProcurement({...input,expectedQuote:expectation.expectedQuote})
 return {expectation,procurement}
}
