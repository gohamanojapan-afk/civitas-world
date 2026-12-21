import {planMerchantProcurement} from './prototype-merchant-inventory.mjs'
import {evaluateMerchantInvestment} from './prototype-merchant-economics.mjs'
// Fixed estimated operating costs are reserved in full before procurement.
// No ledger mutation; the caller must settle actual expenses separately.
export function planBudgetedMerchantProcurement({transportCost=0,handlingCost=0,storageCost=0,capitalRate=0,horizon=1,...input}){
 for(const [k,v] of Object.entries({transportCost,handlingCost,storageCost}))if(!Number.isSafeInteger(v)||v<0)throw RangeError(k)
 const operatingCost=transportCost+handlingCost+storageCost
 const reserve=input.reserve+operatingCost
 if(!Number.isSafeInteger(reserve)||reserve<0||!Number.isSafeInteger(input.reserve)||input.reserve<0)throw RangeError('reserve')
 const plan=planMerchantProcurement({...input,reserve})
 const economics=evaluateMerchantInvestment({quantity:plan.quantity,payment:plan.payment,expectedQuote:input.expectedQuote,lossRate:input.lossRate,scale:input.scale,baseLot:input.baseLot,transportCost,handlingCost,storageCost,capitalRate,horizon})
 if(!economics.profitable||economics.cashRequired>input.capital-input.reserve){
  return {quantity:0,payment:0,capitalAfter:input.capital,occupiedAfter:input.occupied,operatingReserve:0,availableAfter:Math.max(0,input.capital-input.reserve),economics,accepted:false}
 }
 return {...plan,operatingReserve:operatingCost,availableAfter:plan.capitalAfter-reserve,economics,accepted:true}
}
