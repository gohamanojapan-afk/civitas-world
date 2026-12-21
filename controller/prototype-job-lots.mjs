// Integrated 258: demand-backed 90-day production and public-works job lots.
// A merchant purchases physical wool/dye, commissions paid home processing,
// and delivers the textile to a funded customer. A government pays wages and
// consumes real construction materials, for a bounded road improvement.
// Quarterly job supply competes with existing service jobs; no minting.
import {count} from '../engine/src/models/numeric.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve} from './prototype-household-economy.mjs'
import {commodityQuote,merchantAccountId,productStockId} from './prototype-commodity-market.mjs'
import {treasuryId} from './prototype-public-finance.mjs'
const policy=Object.freeze({version:1,mode:'market',daysPerLot:90,woolPerLot:1,dyePerLot:1,textilePerLot:1,textilePriceGoods:2,publicMaterialsGoods:1,roadGainPerLot:.01,peoplePerTextile:20,cargoEquivalentKcal:10000})
const pair=(a,b)=>JSON.stringify([a,b].sort())
export const textileId=id=>'merchant-textile:'+id
const workId=(id,p)=>'commission:'+p+':'+id
const materials=['wool','dye'],commission=['wool','dye','textile']
export const jobLotInventoryEntries=ids=>ids.flatMap(id=>[[textileId(id),0],...commission.map(p=>[workId(id,p),0])])
export function initializeJobLots(w){w.prototypeJobLots={...policy};w.jobLotContracts=[];w.jobLotPostings=[]}
const total=(a,b)=>count(a+b,'job lot sum')
const payPerLot=w=>Math.ceil(policy.daysPerLot*(w.prototypeHouseholdEconomy.serviceGoodsPerDay*goodsScale(w)))
const pricePerLot=w=>Math.round(policy.textilePriceGoods*goodsScale(w))
const materialCost=w=>policy.publicMaterialsGoods*goodsScale(w)
const blank=(w,id,stock,t)=>({year:w.year+1,merchantOpening:stock.get(merchantAccountId(id)),merchantClosing:0,merchantWages:0,rawCost:0,sales:0,treasuryOpening:stock.get(treasuryId(id)),treasuryClosing:0,publicWages:0,publicMaterials:0,textileOpening:stock.get(textileId(id)),textileClosing:0,textileProduced:0,textileSold:0,roadLots:0,roadOpening:t.infrastructureCondition})
export function createJobLotMarket(w,{snapshot,stock,tiles,physical,gate,spare,opening,dailyEnergy,operations,rows}){
 if(!w.prototypeJobLots)return null
 const p=w.prototypeJobLots,scale=goodsScale(w),contracts=[],postings=[],funds=new Map(),diagnostics={},reserves=new Map(),demand=new Map(),publicReserve=new Map(),wage=payPerLot(w),salePrice=pricePerLot(w)
 const bump=k=>diagnostics[k]=(diagnostics[k]??0)+1
 const move=(from,to,n)=>{if(!n||from===to)return;stock.set(from,count(stock.get(from)-n,'job lot source'));stock.set(to,total(stock.get(to),n));operations.push({kind:'moveIndustrialStock',from,to,amount:n})}
 const flow=(source,produced,consumed)=>{stock.set(source,count(stock.get(source)+produced-consumed,'job lot material'));operations.push({kind:'industrialStockFlow',source,produced,consumed,discarded:0})}
 for(const [id,t] of tiles){
  const f=t.annualFoodEvidence,pop=snapshot.population.get(id);funds.set(id,blank(w,id,stock,t))
  // A consumer may buy cloth only after expected food needs are covered;
  // current nutrition evidence is not yet available at this opening stage.
  if(f?.unmet===0&&pop){
   const reserve=householdFoodReserve({population:pop,food:snapshot.food.get(id),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:w.prototypeFoodCommerce.forecastShare,quote:opening.priceQuotes.get(id).foodQuote,baseLot:w.prototypeFoodCommerce.maxKcalPerGoods,scale})
   reserves.set(id,reserve);demand.set(id,Math.floor(pop/p.peoplePerTextile))
  }
  const publicRow=opening.publicPlan?.rows.get(id)
  if(publicRow?.authorityId&&publicRow.authorityId===t.legalOwnerId&&t.legalOwnerId===t.effectiveControllerId){
   const need=Math.ceil(publicRow.unmetRequest*opening.priceQuotes.get(id).foodQuote*scale/w.prototypeFoodCommerce.maxKcalPerGoods)
   publicReserve.set(id,Math.max(0,need-(stock.get('goods:'+id)??0)))
  }
 }
 function runQuarter(quarter,capacity,edges){
  const cargo=new Map(),quarterDemand=new Map([...demand].map(([id,n])=>[id,Math.min(n,Math.ceil(snapshot.population.get(id)/p.peoplePerTextile/4))]))
  const permitted=(from,to)=>from===to||!!(tiles.get(to)&&tiles.get(from).neighbors.includes(to)&&!gate(tiles.get(from),tiles.get(to)).reason)
  const maxCargo=(a,b)=>a===b?Infinity:physical===null?30:Math.floor((physical.get(pair(a,b))??0)/(4*p.cargoEquivalentKcal))
  const cargoLeft=(a,b)=>maxCargo(a,b)-(cargo.get(pair(a,b))??0)
  const spendCargo=(a,b,n)=>{if(a!==b)cargo.set(pair(a,b),(cargo.get(pair(a,b))??0)+n)}
  const workerChoices=id=>[id,...tiles.get(id).neighbors].filter(x=>(capacity.get(x)??0)>0&&permitted(id,x)&&tiles.get(x).legalOwnerId===tiles.get(id).legalOwnerId).sort((a,b)=>Number(b===id)-Number(a===id)||a.localeCompare(b))
  const workerEdgeCap=(a,b)=>a===b?Infinity:physical===null?w.prototypeQuarterlyWork.maxWorkersPerEdge:Math.min(w.prototypeQuarterlyWork.maxWorkersPerEdge,Math.floor((physical.get(pair(a,b))??0)/(4*2*w.prototypeQuarterlyWork.passengerEquivalentKcal)))
  const freeWorker=(id,origin)=>capacity.get(origin)>0&&(origin===id||workerEdgeCap(id,origin)>(edges.get(pair(id,origin))??0))
  function hire(id,origin){
   capacity.set(origin,capacity.get(origin)-1)
   if(id!==origin)edges.set(pair(id,origin),(edges.get(pair(id,origin))??0)+1)
   const row=rows.get(origin);row.quarterWorkers[quarter-1]++;row.jobLotDays+=p.daysPerLot;row.jobLotWages+=wage
  }
  const buyers=id=>[id,...tiles.get(id).neighbors].filter(b=>quarterDemand.get(b)>0&&permitted(id,b)&&cargoLeft(id,b)>=1&&stock.get('goods:'+b)-reserves.get(b)>=salePrice).sort((a,b)=>Number(b===id)-Number(a===id)||a.localeCompare(b))
  // Merchant buys actual raw materials at its own tile. They may have been
  // imported in earlier annual markets. The contractor receives materials
  // at home, processes them, and ships a finished lot back to the merchant.
  // The short route/handling work is included in the 90-day lot.
  for(const [id,t] of tiles){
   if(!buyers(id).length)continue
   const f=funds.get(id),account=merchantAccountId(id),raw=Object.fromEntries(materials.map(k=>[k,stock.get(productStockId(id,k))]))
   const costs=Object.fromEntries(materials.map(k=>[k,commodityQuote(k,t.tradeProductSuitability[k],raw[k],Math.floor(snapshot.population.get(id)/w.prototypeCommodityMarket.peoplePerLot),t.tradeProductEvidence?.products[k])]))
   const rawCost=costs.wool+costs.dye,unitCost=rawCost+wage
   if(unitCost>=salePrice){bump('merchant-unprofitable');continue}
   if(!raw.wool||!raw.dye){bump('merchant-no-materials');continue}
   if(stock.get(account)<unitCost){bump('merchant-no-capital');continue}
   // Posted lots are financially and physically backed, not a claim that
   // they have already found workers. Sequential matching may reduce them.
   const posted=Math.min(raw.wool,raw.dye,Math.floor(stock.get(account)/unitCost),buyers(id).reduce((n,b)=>n+Math.min(quarterDemand.get(b),Math.floor((stock.get('goods:'+b)-reserves.get(b))/salePrice)),0))
   if(!posted)continue
   const posting={id:JSON.stringify([w.year+1,quarter,'textile',id]),year:w.year+1,quarter,employer:id,kind:'textile',posted,filled:0};postings.push(posting)
   const sources=workerChoices(id)
   for(let i=0;i<posted;i++){
    const buyer=buyers(id)[0]
    if(!buyer||stock.get(account)<unitCost||materials.some(k=>stock.get(productStockId(id,k))<1))break
    const origin=sources.find(x=>freeWorker(id,x)&&cargoLeft(id,x)>=(x===buyer&&x!==id?4:3))
    if(origin===undefined){bump('merchant-no-worker-or-route');break}
    const financeOpening=stock.get(account),buyerOpening=stock.get('goods:'+buyer)
    // Spend only existing capital, never future sales. Actual raw materials
    // are moved to work-in-process; output returns before the sale can occur.
    move(account,'goods:'+id,rawCost)
    for(const k of materials){move(productStockId(id,k),workId(origin,k),1);flow(workId(origin,k),0,1)}
    move(account,'goods:'+origin,wage);hire(id,origin)
    flow(workId(origin,'textile'),1,0);move(workId(origin,'textile'),textileId(id),1);spendCargo(id,origin,3)
    // Physical delivery and final consumption in the same quarter.
    move(textileId(id),workId(buyer,'textile'),1);flow(workId(buyer,'textile'),0,1);move('goods:'+buyer,account,salePrice);spendCargo(id,buyer,1)
    quarterDemand.set(buyer,quarterDemand.get(buyer)-1);demand.set(buyer,demand.get(buyer)-1)
    contracts.push({postingId:posting.id,year:w.year+1,quarter,kind:'textile',employer:id,origin,buyer,workers:1,days:p.daysPerLot,wage,rawCosts:costs,materialCost:rawCost,output:1,sale:salePrice,financeOpening,buyerOpening,buyerReserve:reserves.get(buyer),edgeLimit:origin===id?null:workerEdgeCap(id,origin)})
    f.merchantWages+=wage;f.rawCost+=rawCost;f.sales+=salePrice;f.textileProduced++;f.textileSold++;posting.filled++
   }
  }
  // Public projects absorb remaining capacity after private funded lots.
  // The prior relief/treasury stage acts first; keep any residual local
  // projected food gap funded. Road improvement is capped at condition 1.
  for(const [id,t] of tiles){
   if(!publicReserve.has(id))continue
   const account=treasuryId(id),f=funds.get(id),material=materialCost(w),unitCost=material+wage,protectedGoods=publicReserve.get(id)
   const room=Math.max(0,Math.floor((1-f.roadOpening)/p.roadGainPerLot+1e-9)-f.roadLots)
   const posted=Math.min(room,Math.floor(Math.max(0,stock.get(account)-protectedGoods)/unitCost))
   if(!posted){if(room)bump('public-no-surplus-treasury');continue}
   const posting={id:JSON.stringify([w.year+1,quarter,'road',id]),year:w.year+1,quarter,employer:id,kind:'road',posted,filled:0};postings.push(posting)
   const sources=workerChoices(id)
   for(let i=0;i<posted;i++){
    const origin=sources.find(x=>freeWorker(id,x))
    if(origin===undefined){bump('public-no-worker-or-route');break}
    const financeOpening=stock.get(account)
    if(financeOpening-protectedGoods<unitCost)break
    flow(account,0,material);move(account,'goods:'+origin,wage);hire(id,origin)
    contracts.push({postingId:posting.id,year:w.year+1,quarter,kind:'road',employer:id,origin,workers:1,days:p.daysPerLot,wage,materialCost:material,roadGain:p.roadGainPerLot,financeOpening,protectedGoods,edgeLimit:origin===id?null:workerEdgeCap(id,origin)})
    f.publicMaterials+=material;f.publicWages+=wage;f.roadLots++;posting.filled++
   }
  }
 }
 function finish(){
  for(const [id,f] of funds){f.merchantClosing=stock.get(merchantAccountId(id));f.treasuryClosing=stock.get(treasuryId(id));f.textileClosing=stock.get(textileId(id))}
  return {contracts,postings,funds,diagnostics,roadGains:new Map([...funds].map(([id,f])=>[id,f.roadLots*p.roadGainPerLot]))}
 }
 return {runQuarter,finish}
}
export function applyJobLots(w,plan){if(!w.prototypeJobLots)return;w.jobLotContracts=plan.contracts;w.jobLotPostings=plan.postings;w.jobLotDiagnostics=plan.diagnostics;for(const t of w.tiles)t.jobLotFinance=plan.funds.get(t.id)}
export function validateJobLots(w,snapshot,mode){
 const p=w.prototypeJobLots
 if(mode!==undefined&&(!['legacy','market'].includes(mode)||(mode==='market')!==!!p))throw RangeError('job lot policy mismatch')
 if(!p)return
 if(Object.keys(p).length!==Object.keys(policy).length||Object.keys(policy).some(k=>p[k]!==policy[k])||!w.prototypeQuarterlyWork||!w.prototypePublicFinance||!w.prototypeCommodityMarket||!w.prototypeInvestment)throw RangeError('job lot settings')
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),postings=new Map(),counts=new Map(w.tiles.map(t=>[t.id,{merchantWages:0,rawCost:0,sales:0,publicWages:0,publicMaterials:0,textileProduced:0,textileSold:0,roadLots:0}]))
 for(const o of w.jobLotPostings){if(!tiles.has(o.employer)||o.year!==w.year||!Number.isInteger(o.quarter)||o.quarter<1||o.quarter>4||!['textile','road'].includes(o.kind)||o.id!==JSON.stringify([o.year,o.quarter,o.kind,o.employer])||postings.has(o.id)||!count(o.posted,'posted')||count(o.filled,'filled')>o.posted)throw RangeError('job lot posting');postings.set(o.id,{o,n:0})}
 for(const x of w.jobLotContracts){
  const a=tiles.get(x.employer),b=tiles.get(x.origin),j=postings.get(x.postingId)
  if(!a||!b||!j||j.o.employer!==x.employer||j.o.quarter!==x.quarter||j.o.kind!==x.kind||x.year!==w.year||x.workers!==1||x.days!==p.daysPerLot||x.wage!==payPerLot(w)||a!==b&&(!a.neighbors.includes(b.id)||!b.neighbors.includes(a.id)||!count(x.edgeLimit,'job edge limit')||x.edgeLimit>w.prototypeQuarterlyWork.maxWorkersPerEdge)||a===b&&x.edgeLimit!==null||count(x.financeOpening,'job finance opening')<x.wage+count(x.materialCost,'job materials'))throw RangeError('job lot contract')
  j.n++;const f=counts.get(a.id)
  if(x.kind==='textile'){
   const buyer=tiles.get(x.buyer)
   if(!buyer||buyer!==a&&(!a.neighbors.includes(buyer.id)||!buyer.neighbors.includes(a.id))||x.output!==1||x.sale!==pricePerLot(w)||x.materialCost!==count(x.rawCosts.wool,'wool price')+count(x.rawCosts.dye,'dye price')||x.sale<=x.wage+x.materialCost||x.sale>count(x.buyerOpening,'buyer cash')-count(x.buyerReserve,'buyer reserve'))throw RangeError('textile job settlement')
   f.merchantWages+=x.wage;f.rawCost+=x.materialCost;f.sales+=x.sale;f.textileProduced++;f.textileSold++
  }else{
   if(x.materialCost!==materialCost(w)||x.roadGain!==p.roadGainPerLot||x.wage+x.materialCost>x.financeOpening-count(x.protectedGoods,'protected treasury'))throw RangeError('public job settlement')
   f.publicWages+=x.wage;f.publicMaterials+=x.materialCost;f.roadLots++
  }
 }
 for(const {o,n} of postings.values())if(o.filled!==n)throw RangeError('job lot fill evidence')
 for(const [id,t] of tiles){
  for(const k of commission)if(snapshot.industrialInventory.get(workId(id,k))!==0)throw RangeError('unfinished commission inventory')
  count(snapshot.industrialInventory.get(textileId(id)),'textile inventory')
  if(!w.year)continue
  const f=t.jobLotFinance,q=counts.get(id),e=t.tradeProductEvidence,g=t.publicFinanceEvidence
  if(!f||f.year!==w.year||Object.keys(q).some(k=>f[k]!==q[k])||f.merchantOpening+f.sales-f.merchantWages-f.rawCost!==f.merchantClosing||f.merchantClosing!==e?.merchantOpening||f.treasuryOpening!==g?.treasuryClosing||f.treasuryOpening-f.publicWages-f.publicMaterials!==f.treasuryClosing||f.treasuryClosing!==snapshot.industrialInventory.get(treasuryId(id))||f.textileOpening+f.textileProduced-f.textileSold!==f.textileClosing||f.textileClosing!==snapshot.industrialInventory.get(textileId(id))||!Number.isFinite(f.roadOpening)||f.roadOpening<0||f.roadOpening>1||f.roadOpening+f.roadLots*p.roadGainPerLot>1+1e-9)throw RangeError('job lot balance mismatch')
  for(const k of ['merchantOpening','merchantClosing','treasuryOpening','treasuryClosing','textileOpening','textileClosing'])count(f[k],k)
  if(f.roadLots&&t.infrastructureCondition+1e-9<Math.min(1,f.roadOpening*.95+f.roadLots*p.roadGainPerLot))throw RangeError('public job infrastructure mismatch')
 }
}
