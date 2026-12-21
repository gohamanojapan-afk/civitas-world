// Integrated 229: optional, read-only observation of the actual annual planners.
// A candidate receives exactly one first-exit reason (not every overlapping
// unmet condition). Counts are candidate-years, not unique entities.
import {FOOD_ACCESS_REGIONS,summarizeFoodAccess} from './food-access-diagnostics.mjs'
import {createBarterAudit,summarizeBarter} from './barter-diagnostics.mjs'
function counter(){
 const outcomes={}
 let evaluated=0
 return {record(reason){evaluated++;outcomes[reason]=(outcomes[reason]??0)+1},summary(){return {evaluated,outcomes:{...outcomes}}}}
}
export function createEmergenceAudit(){
 return {barter:createBarterAudit(),enterprise:{...counter(),status:'not-called'},bank:{status:'not-called',eligibleCurrencies:null,formation:counter(),renewal:counter()}}
}
const sum=values=>{let n=0n;for(const v of values)n+=BigInt(v);return n.toString()}
const registry=(world,key)=>world.entities?.[key]??[]
function priceSummary(w,tiles,snapshot){
 const active=tiles.filter(t=>snapshot.population.get(t.id)>0),base=w.prototypeFoodCommerce.maxKcalPerGoods
 const vals=tiles.map(t=>t.regionalPriceEvidence),pop=active.reduce((n,t)=>n+snapshot.population.get(t.id),0)
 const sold=sum(vals.map(x=>x.foodSold)),bought=sum(vals.map(x=>x.foodBought)),sales=sum(vals.map(x=>x.goodsFromFoodSales)),spent=sum(vals.map(x=>x.goodsSpentOnFood))
 return {tiles:tiles.length,population:pop,...(w.prototypeCorridorTrade?Object.fromEntries(['corridorFoodBought','corridorFoodSold','corridorFoodHandled','corridorSourceGoods','corridorGoodsSpent','corridorFreightGoods','corridorMarginGoods','corridorRoadFundsAdded','corridorPurchasingGoods','corridorRoadInvestmentGoods','closingRoadFundGoods'].map(k=>[k,sum(vals.map(x=>x[k]))])):{}),...(w.prototypeInformalTrade?{informalFoodSold:sum(vals.map(x=>x.informalFoodSold)),informalFoodBought:sum(vals.map(x=>x.informalFoodBought)),informalGoodsReceived:sum(vals.map(x=>x.informalGoodsReceived)),informalGoodsSpent:sum(vals.map(x=>x.informalGoodsSpent)),meanInformalFreightQuote:BigInt(sum(vals.map(x=>x.informalFoodBought)))>0n?vals.reduce((n,x)=>n+x.informalFreightQuoteWeighted,0)/Number(sum(vals.map(x=>x.informalFoodBought))):null}:{}),meanFoodQuote:pop?active.reduce((n,t)=>n+t.regionalPriceEvidence.foodQuote*snapshot.population.get(t.id),0)/pop:null,minFoodQuote:active.length?active.reduce((n,t)=>Math.min(n,t.regionalPriceEvidence.foodQuote),Infinity):null,maxFoodQuote:active.length?active.reduce((n,t)=>Math.max(n,t.regionalPriceEvidence.foodQuote),0):null,foodSold:sold,foodBought:bought,goodsFromSales:sales,goodsSpentOnFood:spent,realizedSellerPrice:BigInt(sold)>0n?Number(sales)*base/(Number(sold)*(w.prototypeGoodsScale??1)):null,realizedBuyerPrice:BigInt(bought)>0n?Number(spent)*base/(Number(bought)*(w.prototypeGoodsScale??1)):null,carrierGoods:sum(vals.map(x=>x.goodsFromCarrierServices)),goodsProduced:sum(vals.map(x=>x.goodsProduced)),mineralGoodsProduced:sum(vals.map(x=>x.mineralGoodsProduced)),craftGoodsProduced:sum(vals.map(x=>x.craftGoodsProduced)),closingGoods:sum(vals.map(x=>x.closingGoods))}
}
export function summarizeEmergence(audit,opening,closing,snapshot,requests,exchanges){
 const kinds={}
 // Only newly committed annual events: no history clone or rescan.
 for(let i=(opening.annualChronicle??[]).length;i<(closing.annualChronicle??[]).length;i++){
  const key=closing.annualChronicle[i].kind??'unspecified'
  kinds[key]=(kinds[key]??0)+1
 }
 const foodEvidence=closing.tiles.map(t=>t.annualFoodEvidence).filter(e=>e?.year===closing.year)
 const annualFood=foodEvidence.length===closing.tiles.length&&foodEvidence.length?{demand:sum(foodEvidence.map(e=>e.demand)),harvest:sum(foodEvidence.map(e=>e.harvest)),consumed:sum(foodEvidence.map(e=>e.consumed)),unmet:sum(foodEvidence.map(e=>e.unmet)),discarded:sum(foodEvidence.map(e=>e.discarded)),shortageTiles:foodEvidence.filter(e=>e.unmet>0).length,foodShortageDeaths:sum(closing.tiles.map(t=>t.annualVitalEvidence?.shortageDeaths??0))}:null
 const foodAccess=annualFood&&audit.barter.openingAccess?summarizeFoodAccess(audit.barter.openingAccess,closing):null
 const regionalPrices=closing.prototypeRegionalPrices?{unit:'existing-goods per base food lot',goodsScale:closing.prototypeGoodsScale??1,baseLotKcal:closing.prototypeFoodCommerce.maxKcalPerGoods,...priceSummary(closing,closing.tiles,snapshot),sampleRegions:FOOD_ACCESS_REGIONS.map(r=>({...r,...priceSummary(closing,closing.tiles.filter(t=>(t.referenceRegionId??t.regionId)===r.referenceRegionId),snapshot)})).filter(r=>r.tiles)}:null
 const localEconomy=closing.prototypeHouseholdEconomy?{goodsScale:closing.prototypeGoodsScale??1,...Object.fromEntries(['workforce','transport','farm','extraction','industry','retail','services','remaining',...(closing.prototypeCommodityMarket?['commodityProduction','commodityTransport']:[]),'foodMarketed','retailFoodHandled','retailWorkDays','serviceDays','goodsUse','externalGoodsReceived','externalGoodsPaid','goodsProduced','farmPay','retailPay','servicePay','householdIncome','householdNetSpending'].map(k=>[k,sum(closing.tiles.map(t=>t.localEconomyEvidence[k]))])),retailTiles:closing.tiles.filter(t=>t.localEconomyEvidence.retail>0).length,serviceTiles:closing.tiles.filter(t=>t.localEconomyEvidence.services>0).length}:null
 const commodityMarket=closing.prototypeCommodityMarket?{activeContracts:closing.tradeContracts.filter(c=>c.status==='active').length,shipments:closing.tradeProductShipments.length,contractDue:sum(closing.tradeContracts.filter(c=>c.last?.year===closing.year).map(c=>c.last.due)),contractDelivered:sum(closing.tradeContracts.filter(c=>c.last?.year===closing.year).map(c=>c.last.delivered)),freightReceipts:sum(closing.tiles.map(t=>t.tradeProductEvidence.freightReceipts)),merchantMargin:sum(closing.tiles.map(t=>t.tradeProductEvidence.merchantMargin)),products:Object.fromEntries(['wool','spice','dye'].map(p=>[p,Object.fromEntries(['produced','bought','sold','consumed','closingStock','productionWorkers','paid','sourceReceipts','forwardSupply','forwardDemand'].map(k=>[k,sum(closing.tiles.map(t=>t.tradeProductEvidence.products[p][k]))]))]))}:null
 const entityCounts=Object.fromEntries(['nations','settlements','industries','markets','currencies','firms','banks','religions','technologies','civilizations',...(closing.prototypeLocalCommerce?['merchantCarriers','merchantRoutes']:[])].map(k=>[k,registry(closing,k).length]))
 const activeCounts=Object.fromEntries(['nations','industries','markets','currencies','firms','banks'].map(k=>[k,registry(closing,k).filter(r=>r.status==='active').length]))
 return {
  schema:'civitas-emergence-v2',openingYear:opening.year,year:closing.year,
  barter:summarizeBarter(audit.barter),...(foodAccess?{foodAccess}:{}),...(regionalPrices?{regionalPrices}:{}),...(localEconomy?{localEconomy}:{}),...(commodityMarket?{commodityMarket}:{}),
  finance:{enterprise:{status:audit.enterprise.status,...audit.enterprise.summary()},bank:{status:audit.bank.status,eligibleCurrencies:audit.bank.eligibleCurrencies,formation:audit.bank.formation.summary(),renewal:audit.bank.renewal.summary()}},
  opening:{industries:registry(opening,'industries').length,currencies:registry(opening,'currencies').length,circulationRows:(opening.commodityCirculation??[]).length},
  committed:{entityCounts,activeCounts,population:sum(snapshot.population.values()),births:sum(requests.map(r=>r.realized?.births??0)),deaths:sum(requests.map(r=>r.realized?.deaths??0)),tradeExchanges:exchanges.length,...(closing.prototypeCorridorTrade?{corridorCommerce:{exchanges:exchanges.filter(x=>x.corridorTrade).length,food:sum(exchanges.filter(x=>x.corridorTrade).map(x=>x.food)),freightGoods:sum(exchanges.flatMap(x=>(x.corridorReceipts??[]).map(r=>r.freightGoods))),marginGoods:sum(exchanges.flatMap(x=>(x.corridorReceipts??[]).map(r=>r.marginGoods))),roadGoods:regionalPrices.corridorRoadFundsAdded,roadInvestmentGoods:regionalPrices.corridorRoadInvestmentGoods}}:{}),...(closing.prototypeInformalTrade?{informalCommerce:{exchanges:exchanges.filter(x=>x.informalTrade).length,food:sum(exchanges.filter(x=>x.informalTrade).map(x=>x.food)),goods:sum(exchanges.filter(x=>x.informalTrade).map(x=>x.goods))}}:{}),tradeFood:sum(exchanges.map(x=>x.food)),tradeGoods:sum(exchanges.map(x=>x.goods)),...(closing.prototypeLocalCommerce?{localCommerce:{compactExchanges:exchanges.filter(x=>x.localCompact).length,frontierExchanges:exchanges.filter(x=>x.frontierTrade).length,merchantExchanges:exchanges.filter(x=>x.merchantTransit).length,compactFood:sum(exchanges.filter(x=>x.localCompact).map(x=>x.food)),merchantFood:sum(exchanges.filter(x=>x.merchantTransit).map(x=>x.food)),carrierGoods:sum(exchanges.flatMap(x=>(x.carrierFees??[]).map(f=>f.goods)))}}:{}),...(annualFood?{annualFood}:{}),eventKinds:kinds}
 }
}
