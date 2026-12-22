// Integrated 264: a worker-owned trading enterprise, financed only from
// existing cohort savings. No public grant, new money, loan or personal NPC.
import {count} from '../engine/src/models/numeric.mjs'
import {workerSavingsId} from './prototype-worker-market.mjs'
export const entrepreneurSettings=Object.freeze({version:1,maxSeedShareBps:5000})
export const entrepreneurId=id=>'entrepreneur-capital:'+id
export const entrepreneurEntries=ids=>ids.map(id=>[entrepreneurId(id),0])
const blank=(w,t,opening)=>({year:w.year+1,foundingYear:t.entrepreneurEvidence?.foundingYear??null,opening,contributed:0,purchases:0,wages:0,sales:0,profit:0,contracts:0,closing:opening})
export function createEntrepreneurMarket(w,stock,operations){
 if(!w.prototypeEntrepreneur)return null
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),rows=new Map(w.tiles.map(t=>[t.id,blank(w,t,count(stock.get(entrepreneurId(t.id)),'opening entrepreneur cash'))]))
 const move=(from,to,amount)=>{
  if(!amount)return
  if(stock.get(from)<amount)throw RangeError('unfunded entrepreneur transaction')
  operations.push({kind:'moveIndustrialStock',from,to,amount})
  stock.set(from,stock.get(from)-amount);stock.set(to,count(stock.get(to)+amount,'entrepreneur transfer'))
 }
 // Found only upon a real profitable cargo fill, after food withdrawals;
 // the cargo planner already requires an entire annual physical food reserve.
 // Advance only the first order's actual cost, capped at half of the surviving
 // savings. The rest remains available for household food purchases.
 function fund(id,seller,wage){
  const r=rows.get(id),account=entrepreneurId(id),saving=workerSavingsId(id),cost=count(seller+wage,'cargo working capital')
  if(r.foundingYear===null){
   const t=tiles.get(id),limit=Math.floor(stock.get(saving)*w.prototypeEntrepreneur.maxSeedShareBps/10000),seed=cost
   if(t.annualFoodEvidence?.unmet!==0||seed>limit||!seed)return null
   move(saving,account,seed);r.contributed=seed;r.foundingYear=w.year+1
  }
  const opening=count(stock.get(account),'entrepreneur working capital')
  if(opening<cost)return null
  move(account,'goods:'+id,seller);move(account,'goods:'+id,wage)
  r.purchases=count(r.purchases+seller,'entrepreneur purchases');r.wages=count(r.wages+wage,'entrepreneur wages')
  return {account,capitalOpening:opening,contributed:r.contracts===0?r.contributed:0}
 }
 function settle(id,buyer,paid,margin,deal){
  const r=rows.get(id)
  move('goods:'+buyer,deal.account,paid)
  r.sales=count(r.sales+paid,'entrepreneur sales');r.profit=count(r.profit+margin,'entrepreneur profit');r.contracts++
  return {...deal,capitalClosing:stock.get(deal.account)}
 }
 function finish(){for(const [id,r] of rows)r.closing=count(stock.get(entrepreneurId(id)),'closing enterprise cash');return rows}
 return {fund,settle,finish}
}
export function applyEntrepreneur(w,rows){if(w.prototypeEntrepreneur)for(const t of w.tiles)t.entrepreneurEvidence=rows.get(t.id)}
export function validateEntrepreneur(w,snapshot,expected){
 const p=w.prototypeEntrepreneur
 if(expected!==undefined&&(!['legacy','worker-owned'].includes(expected)||(expected==='worker-owned')!==!!p))throw RangeError('entrepreneur policy mismatch')
 const contracts=w.temporaryCargoContracts??[]
 if(!p){if(w.tiles.some(t=>Object.hasOwn(t,'entrepreneurEvidence')||snapshot.industrialInventory?.has(entrepreneurId(t.id)))||contracts.some(c=>c.entrepreneur!==undefined))throw RangeError('unconfigured entrepreneur');return}
 if(!w.prototypeTemporaryCargo||!w.prototypeWorkerMarket||Object.keys(p).length!==Object.keys(entrepreneurSettings).length||Object.keys(p).some(k=>p[k]!==entrepreneurSettings[k]))throw RangeError('entrepreneur settings')
 const by=new Map(w.tiles.map(t=>[t.id,[]]))
 for(const c of contracts)if(c.entrepreneur!==undefined){
  if(!c.entrepreneur||!by.has(c.origin))throw RangeError('entrepreneur contract')
  by.get(c.origin).push(c)
 }
 for(const t of w.tiles){
  const id=t.id,cash=count(snapshot.industrialInventory.get(entrepreneurId(id)),'entrepreneur capital stock'),cs=by.get(id)
  if(!w.year){if(cash||t.entrepreneurEvidence||cs.length)throw RangeError('premature entrepreneur');continue}
  const r=t.entrepreneurEvidence,s=t.workerSavingsEvidence
  if(!r||!s||r.year!==w.year||r.contributed!==s.entrepreneurContribution||r.closing!==cash)throw RangeError('entrepreneur evidence')
  for(const k of ['opening','contributed','purchases','wages','sales','profit','contracts','closing'])count(r[k],k)
  if(r.foundingYear===null){if(Object.keys(r).some(k=>!['year','foundingYear'].includes(k)&&r[k]!==0)||cs.length)throw RangeError('unfounded entrepreneur');continue}
  if(!Number.isInteger(r.foundingYear)||r.foundingYear<1||r.foundingYear>w.year||r.contracts!==cs.length||r.contributed!==(r.foundingYear===w.year?(cs[0]?.sellerGoods??0)+(cs[0]?.wage??0):0)||r.contributed>Math.floor((s.opening-s.withdrawn)*p.maxSeedShareBps/10000)||r.foundingYear===w.year&&(!r.contributed||r.opening||!cs.length))throw RangeError('entrepreneur formation')
  let balance=r.opening,purchases=0,wages=0,sales=0,profit=0
  for(const [i,c] of cs.entries()){
   const e=c.entrepreneur,contribution=i===0?r.contributed:0
   balance=count(balance+contribution,'funded capital')
   if(e.account!==entrepreneurId(id)||e.contributed!==contribution||e.capitalOpening!==balance||balance<c.sellerGoods+c.wage||e.capitalClosing!==balance-c.sellerGoods-c.wage+c.buyerGoods)throw RangeError('entrepreneur contract capital')
   balance=e.capitalClosing;purchases+=c.sellerGoods;wages+=c.wage;sales+=c.buyerGoods;profit+=c.margin
  }
  const inventoryPurchases=count(r.inventoryPurchases??0,'merchant inventory purchases')
  if(inventoryPurchases!==(t.merchantHarvestEvidence?.payment??0))throw RangeError('merchant purchase evidence')
  const inventorySales=count(r.inventorySales??0,'merchant inventory sales')
  if(inventorySales!==(t.merchantOpeningEvidence?.payment??0))throw RangeError('merchant sales evidence')
  const spent=w.prototypeEntrepreneurEquipment?count(r.investmentSpent,'merchant investment spent'):0
  if(!w.prototypeEntrepreneurEquipment&&r.investmentSpent!==undefined)throw RangeError('unconfigured merchant investment')
  const warehouseSpent=w.prototypeEntrepreneurStorage?count(r.warehouseSpent,"warehouse spent"):0,warehouseRevenue=w.prototypeEntrepreneurStorage?count(r.warehouseRevenue,"warehouse revenue"):0
  if(r.purchases!==purchases||r.wages!==wages||r.sales!==sales||r.profit!==profit||r.profit!==sales-purchases-wages||r.closing!==balance+inventorySales-inventoryPurchases-spent-warehouseSpent+warehouseRevenue||r.closing!==r.opening+r.contributed+r.profit+inventorySales-inventoryPurchases-spent-warehouseSpent+warehouseRevenue)throw RangeError('entrepreneur capital reconciliation')
 }
}

