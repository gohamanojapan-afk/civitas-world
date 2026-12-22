// Integrated 269: paired 20-year controlled runs, reusing the real Economics
// Lab annual planner/commit and conservation audits. Only starting conditions
// vary; no mid-run demand, capital, weather or inventory injections.
import {runMerchantInventoryExperiment} from './economics-lab.mjs'
export const merchantSweepConditions=Object.freeze([
 [200,300,2000,800,180e6],[200,500,4000,800,180e6],
 [100,300,4000,500,180e6],[300,500,4000,1000,250e6],
 [200,300,2000,400,120e6],[200,300,10000,800,180e6],
 [200,300,1000,800,180e6],[300,600,8000,1200,300e6]
].map(([originPopulation,buyerPopulation,buyerGoods,initialStock,linkCapacity])=>Object.freeze({originPopulation,buyerPopulation,buyerGoods,initialStock,linkCapacity})))
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
export function summarizeMerchantPair(result){
 const [lease,owned]=result.runs
 if(lease.id!=='merchant-storage'||owned.id!=='merchant-owned')throw Error('expected matched merchant arms')
 for(const [i,t] of lease.history[0].rows.entries()){
  const u=owned.history[0].rows[i]
  if(t.id!==u.id||t.population!==u.population||t.foodStock!==u.foodStock||t.goods!==u.goods||u.merchantStock!==0)throw Error('unmatched merchant initial state')
 }
 for(const r of result.runs)for(const y of r.history.slice(1)){
  if(y.foodBalanceError||y.tradeBalanceError||!y.purchasingPowerReconciled||y.foodAudit?.transitBalanceError!==0||y.foodAudit.rows.some(t=>t.balanceError!==0))throw Error('merchant sweep conservation')
 }
 const rows=owned.history.flatMap(y=>y.rows.map(t=>({...t,year:y.year})))
 const purchases=rows.filter(t=>t.merchantHarvest?.quantity),sales=rows.filter(t=>t.merchantOpening?.quantity)
 const attempted=rows.filter(t=>t.merchantOpening?.inventory>0)
 const noLocalDemand=attempted.filter(t=>!t.merchantOpening.demand)
 const accounts=rows.flatMap(t=>t.merchantAccounting?[t.merchantAccounting]:[])
 if(accounts.some(a=>a.inventoryProfit===null))throw Error('unexpected endowment basis')
 const costs=sum(accounts,a=>a.purchaseCost),receipts=sum(accounts,a=>a.saleRevenue),loss=sum(accounts,a=>a.spoilageCost),cogs=sum(accounts,a=>a.costOfSales)
 const closing=sum(owned.history.at(-1).rows,t=>t.merchantAccounting?.closingCost??0)
 if(costs-cogs-loss!==closing)throw Error('merchant sweep cost reconciliation')
 const repeatedPurchases=purchases.filter(t=>purchases.some(u=>u.id===t.id&&u.year<t.year)).length
 return {purchaseYears:purchases.map(t=>t.year),saleYears:sales.map(t=>t.year),repeatedPurchases,openingWithStock:attempted.length,noLocalDemand:noLocalDemand.length,noCash:attempted.filter(t=>t.merchantOpening.demand>0&&t.merchantOpening.buyerCash===0).length,noHandling:attempted.filter(t=>t.merchantOpening.demand>0&&t.merchantOpening.handling===0).length,purchasedKcal:sum(purchases,t=>t.merchantHarvest.quantity),soldKcal:sum(sales,t=>t.merchantOpening.quantity),purchaseCost:costs,saleRevenue:receipts,spoilageCost:loss,costOfSales:cogs,inventoryProfit:receipts-cogs-loss,closingCost:closing,leasePopulation:lease.history.at(-1).population,ownedPopulation:owned.history.at(-1).population,leaseUnmet:sum(lease.history,y=>y.unmet??0),ownedUnmet:sum(owned.history,y=>y.unmet??0)}
}
export function runMerchantInventorySweep({seeds=[1,42,97],years=20,conditions=merchantSweepConditions}={}){
 return seeds.flatMap(seed=>conditions.map(condition=>{
  const options={seed,years,...condition}
  return {options,...summarizeMerchantPair(runMerchantInventoryExperiment(options))}
 }))
}
