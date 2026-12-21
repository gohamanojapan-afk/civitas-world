// Pure ex-ante evaluation. All monetary amounts are integer scaled goods.
// Costs are estimates, not ledger debits; capital opportunity cost is not cash expenditure.
export function evaluateMerchantInvestment({quantity,payment,expectedQuote,lossRate,scale,baseLot,transportCost=0,handlingCost=0,storageCost=0,capitalRate=0,horizon=1}){
 for(const [k,v] of Object.entries({quantity,payment,scale,baseLot,transportCost,handlingCost,storageCost}))if(!Number.isSafeInteger(v)||v<0)throw RangeError(k)
 if(!scale||!baseLot||!Number.isFinite(expectedQuote)||expectedQuote<=0)throw RangeError('quote units')
 for(const [k,v] of Object.entries({lossRate,horizon}))if(!Number.isFinite(v)||v<0||v>1)throw RangeError(k)
 if(!Number.isFinite(capitalRate)||capitalRate<0)throw RangeError('capitalRate')
 if((quantity===0)!==(payment===0))throw RangeError('quantity/payment mismatch')
 const expectedSaleQuantity=Math.floor(quantity*(1-lossRate))
 const expectedRevenue=Math.floor(expectedSaleQuantity*expectedQuote*scale/baseLot)
 const operatingCost=transportCost+handlingCost+storageCost
 const cashRequired=payment+operatingCost
 const opportunityCost=Math.ceil(cashRequired*capitalRate*horizon)
 const expectedCashProfit=expectedRevenue-cashRequired
 const expectedEconomicProfit=expectedCashProfit-opportunityCost
 for(const v of [expectedRevenue,operatingCost,cashRequired,opportunityCost,expectedCashProfit,expectedEconomicProfit])if(!Number.isSafeInteger(v))throw RangeError('monetary overflow')
 return {expectedSaleQuantity,expectedRevenue,operatingCost,cashRequired,opportunityCost,expectedCashProfit,expectedEconomicProfit,profitable:quantity>0&&expectedEconomicProfit>0}
}
