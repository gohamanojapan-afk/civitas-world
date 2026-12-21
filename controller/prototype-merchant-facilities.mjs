// Integrated 255: explicitly financed productive concessions.
// One first integrated mine/smelter/smith expansion project per site,
// funded by a neighboring actual tool buyer's existing merchant account.
// A 20-year undiscounted payback screen is a forecast, not a sales promise.
// Revenue rights apply only to new tools actually made to order using the
// investor's incremental smith slot. No tax on existing capacity/sales.
import {count} from '../engine/src/models/numeric.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {householdFoodReserve,takeLocalLabor} from './prototype-household-economy.mjs'
const settings=Object.freeze({version:1,mode:'merchant',paybackYears:20,royaltyShare:.5,workingKits:1,carrierWorkers:1})
const sectors=['mine','smelter','smith']
const capital=id=>'merchant-capital:'+id
export const facilityRoyaltyId=id=>'facility-royalty:'+id
export const facilityWorkingId=id=>'facility-working:'+id
export const facilityMaterialId=id=>'facility-material:'+id
export const merchantFacilityInventoryEntries=ids=>ids.flatMap(id=>[[facilityRoyaltyId(id),0],[facilityWorkingId(id),0],[facilityMaterialId(id),0]])
export function initializeMerchantFacilities(world){world.prototypeMerchantFacilities={...settings};world.merchantFacilityProjects=[]}
export function facilityRoyaltyPerKit(world){return Math.floor(world.prototypeToolEconomy.toolPriceGoods*goodsScale(world)*world.prototypeMerchantFacilities.royaltyShare)}
const add=(a,b)=>count(a+b,'facility finance total')
export function planMerchantFacilities(world,snapshot,{toolPlan,labor,food,priceQuotes,dailyEnergy,preorders=[]}){
 const p=world.prototypeMerchantFacilities,operations=[],bySite=new Map(),funds=new Map(),diagnostics={}
 if(!p)return {operations,bySite,funds,diagnostics,projects:[],next:snapshot}
 const scale=goodsScale(world),baseLot=world.prototypeFoodCommerce.maxKcalPerGoods,fp=world.prototypeFacilityEconomy,price=Math.round(world.prototypeToolEconomy.toolPriceGoods*scale),landed=price+Math.round(world.prototypeToolEconomy.shippingGoods*scale)
 const stock=new Map(snapshot.industrialInventory),tiles=new Map(world.tiles.map(t=>[t.id,t])),projects=structuredClone(world.merchantFacilityProjects),byProject=new Map(projects.map(x=>[x.id,x])),owned=new Set(projects.map(x=>x.site)),deposits=new Map(world.tiles.map(t=>[t.id,[]])),nextYear=world.year+1
 for(const d of world.mineralDeposits)deposits.get(d.tileId).push(d)
 const fund=id=>{if(!funds.has(id))funds.set(id,{year:nextYear,opening:stock.get(capital(id)),royalties:0,materials:0,wages:0,workingCapital:0,closing:0});return funds.get(id)}
 const bump=k=>diagnostics[k]=(diagnostics[k]??0)+1
 const move=(from,to,n)=>{if(!n)return;stock.set(from,count(stock.get(from)-n,'facility transfer'));stock.set(to,add(stock.get(to),n));operations.push({kind:'moveIndustrialStock',from,to,amount:n})}
 const consume=(source,n)=>{stock.set(source,count(stock.get(source)-n,'facility material'));operations.push({kind:'industrialStockFlow',source,produced:0,consumed:n,discarded:0})}
 // Royalties reserved by the tool market are not available for other
 // spending until this post-commodity stage; the commodity account opening
 // remains exactly equal to the warehouse account's closing.
 for(const x of projects){
  const r=toolPlan.rows.get(x.site),spent=r.fundedOwnPayment??0
  x.last={year:nextYear,royalties:0,workingSpent:spent}
  x.workingSpent=add(x.workingSpent,spent)
 }
 for(const s of toolPlan.shipments)for(const q of s.royalties??[]){
  const x=byProject.get(q.projectId)
  if(!x||x.site!==s.source||x.owner!==q.owner)throw RangeError('unknown concession royalty')
  x.lifetimeRoyalties=add(x.lifetimeRoyalties,q.payment);x.last.royalties=add(x.last.royalties,q.payment)
 }
 for(const t of world.tiles){const n=stock.get(facilityRoyaltyId(t.id));if(n){const f=fund(t.id);move(facilityRoyaltyId(t.id),capital(t.id),n);f.royalties=n}}
 // No unbacked industrial development: an actual sale establishes the
 // direct connection. The remaining order must still be affordable at
 // this stage, after other commodity spending. One project per site.
 const claimed=new Set()
 for(const s of [...preorders.map(o=>({source:o.source,buyer:o.buyer,quantity:o.quantity,preorder:o})),...toolPlan.shipments]){
  const site=s.source,owner=s.buyer,t=tiles.get(site),r=toolPlan.rows.get(site),b=toolPlan.rows.get(owner),f=food.get(site),l=labor.get(site),c=t.facilityCapacity
  if(owned.has(site)||claimed.has(owner)){bump('existing-or-claimed');continue}
  const funded=s.preorder?s.preorder.quantity:Math.min(b.unfilled,Math.floor(Math.max(0,Math.min(b.openingGoods-b.foodReserve-b.paid,stock.get('goods:'+owner)-b.foodReserve))/landed))
  if(b.foodUnmet||funded<1){bump('no-funded-followup-demand');continue}
  if(r.mineWorkers!==c.mine||!c.mine||r.smelters!==c.smelter||r.smiths!==c.smith||!r.newKits){bump('not-combined-capacity-bound');continue}
  const reserve=deposits.get(site).reduce((n,d)=>n+(snapshot.reserves.get(d.id)??0),0),years=Math.min(p.paybackYears,Math.floor(reserve/(c.mine+1)))
  const ore=[...new Set(deposits.get(site).map(d=>d.inventoryId??'ore-stock'))].reduce((n,k)=>n+(stock.get(k)??0),0)
  if(ore||stock.get('tool-metal:'+site)>=2||!years){bump('materials-not-binding-or-no-reserve');continue}
  // Only when the site's own food-first investment budget cannot cover
  // the integrated expansion. Its inhabitants do not surrender food cash.
  const localReserve=householdFoodReserve({population:snapshot.population.get(site),food:snapshot.food.get(site),harvest:f.harvest,openingPopulation:f.openingPopulation,dailyEnergy,forecastShare:world.prototypeFoodCommerce.forecastShare,quote:priceQuotes.get(site).foodQuote,baseLot,scale})
  const localBudget=f.unmet?0:Math.max(0,stock.get('goods:'+site)-localReserve)
  const localCost=(3*fp.baseGoodsPerSlot+(3-Math.min(3,Math.floor((stock.get('wood:'+site)??0)/fp.timberPerSlot)))*fp.substituteGoodsPerSlot)*scale
  if(localBudget>=localCost){bump('local-investment-affordable');continue}
  const workers=3*fp.workersPerSlot,carrierWorkers=p.carrierWorkers,materials=3*(fp.baseGoodsPerSlot+fp.substituteGoodsPerSlot)*scale,wagePerWorker=Math.max(1,Math.ceil(dailyEnergy*360*priceQuotes.get(site).foodQuote*scale/baseLot)),wages=(workers+carrierWorkers)*wagePerWorker,workingCapital=p.workingKits*price,cost=materials+wages+workingCapital,forecastRevenue=years*facilityRoyaltyPerKit(world)
  if(cost>forecastRevenue){bump('forecast-unprofitable');continue}
  if(l.remaining<workers+carrierWorkers){bump('no-workers');continue}
  if(stock.get(capital(owner))<cost){bump('no-merchant-capital');continue}
  // Same verified neighboring route as the paid tool shipment. The
  // actual generic industrial goods used as prefabricated parts move
  // to the project material account and are permanently consumed there.
  takeLocalLabor(l,'construction',workers);takeLocalLabor(l,'facilityTransport',carrierWorkers)
  const account=capital(owner),material=facilityMaterialId(site),work=facilityWorkingId(site),ff=fund(owner)
  move(account,material,materials);consume(material,materials);move(account,'goods:'+site,wages);move(account,work,workingCapital)
  ff.materials=add(ff.materials,materials);ff.wages=add(ff.wages,wages);ff.workingCapital=add(ff.workingCapital,workingCapital)
  const x={id:'merchant-facility:'+JSON.stringify([nextYear,site,owner]),site,owner,buyer:owner,builtYear:nextYear,slots:{mine:1,smelter:1,smith:1},workers,carrierWorkers,materials,wagePerWorker,wages,workingCapital,cost,forecastYears:years,forecastRevenue,paidToolOrder:s.quantity,...(s.preorder?{preorderId:s.preorder.id}:{}),fundedFollowup:funded,lifetimeRoyalties:0,workingSpent:0,last:{year:nextYear,royalties:0,workingSpent:0}}
  projects.push(x);bySite.set(site,x);owned.add(site);claimed.add(owner);bump('invested')
 }
 for(const [id,f] of funds)f.closing=stock.get(capital(id))
 const ledger=new ConservationLedger(snapshot);if(operations.length)ledger.commit('merchant-facility-preview',operations)
 return {operations,bySite,funds,diagnostics,projects,next:ledger.snapshot()}
}
export function applyMerchantFacilities(world,plan){
 if(!world.prototypeMerchantFacilities)return
 world.merchantFacilityProjects=plan.projects;world.merchantFacilityDiagnostics=plan.diagnostics
 for(const t of world.tiles){const f=plan.funds.get(t.id);if(f)t.merchantFacilityFund=f;else delete t.merchantFacilityFund}
}
export function validateMerchantFacilities(world,snapshot,mode){
 const p=world.prototypeMerchantFacilities
 if(mode!==undefined&&(!['legacy','merchant'].includes(mode)||(mode==='merchant')!==!!p))throw RangeError('merchant facility policy mismatch')
 if(!p)return
 if(Object.keys(p).length!==Object.keys(settings).length||Object.keys(settings).some(k=>p[k]!==settings[k])||!world.prototypeFacilityEconomy||!world.prototypePublicFinance||!world.prototypeCommodityMarket)throw RangeError('merchant facility settings')
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),projects=new Map(),sites=new Set(),builtBySite=new Map(),funds=new Map(),royalties=new Map(),fund=id=>{if(!funds.has(id))funds.set(id,{royalties:0,materials:0,wages:0,workingCapital:0});return funds.get(id)},scale=goodsScale(world),fp=world.prototypeFacilityEconomy
 for(const x of world.merchantFacilityProjects){
  const t=tiles.get(x.site),owner=tiles.get(x.owner)
  if(!t||!owner||x.site===x.owner||x.buyer!==x.owner||projects.has(x.id)||sites.has(x.site)||!t.neighbors.includes(x.owner)||!owner.neighbors.includes(x.site)||x.id!=='merchant-facility:'+JSON.stringify([x.builtYear,x.site,x.owner])||!x.builtYear||x.builtYear>world.year||sectors.some(k=>x.slots[k]!==1||t.facilityCapacity[k]<1))throw RangeError('merchant facility ownership')
  for(const k of ['builtYear','workers','carrierWorkers','materials','wagePerWorker','wages','workingCapital','cost','forecastYears','forecastRevenue','paidToolOrder','fundedFollowup','lifetimeRoyalties','workingSpent'])count(x[k],k)
  if(x.workers!==3*fp.workersPerSlot||x.carrierWorkers!==p.carrierWorkers||x.materials!==3*(fp.baseGoodsPerSlot+fp.substituteGoodsPerSlot)*scale||x.wages!==(x.workers+x.carrierWorkers)*x.wagePerWorker||x.workingCapital!==Math.round(world.prototypeToolEconomy.toolPriceGoods*scale)*p.workingKits||x.cost!==x.materials+x.wages+x.workingCapital||!x.forecastYears||x.forecastYears>p.paybackYears||x.forecastRevenue!==x.forecastYears*facilityRoyaltyPerKit(world)||x.cost>x.forecastRevenue||!x.paidToolOrder||!x.fundedFollowup||x.workingSpent>x.workingCapital||!x.last||x.last.year!==world.year||count(x.last.workingSpent,'annual working capital')!==t.toolEconomyEvidence?.fundedOwnPayment||x.last.workingSpent>x.workingSpent||count(x.last.royalties,'annual royalties')>x.lifetimeRoyalties)throw RangeError('merchant facility account')
  if(snapshot.industrialInventory.get(facilityWorkingId(x.site))!==x.workingCapital-x.workingSpent)throw RangeError('merchant working capital reconciliation')
  if(x.builtYear===world.year){
   builtBySite.set(x.site,x)
   const e=t.facilityEvidence;if(!e||sectors.some(k=>e.merchantBuilt[k]!==1)||x.last.royalties||x.last.workingSpent||!(x.preorderId?(world.toolPreorders??[]).some(s=>s.id===x.preorderId&&s.source===x.site&&s.buyer===x.buyer&&s.quantity===x.paidToolOrder):(world.toolShipments??[]).some(s=>s.source===x.site&&s.buyer===x.buyer&&s.quantity===x.paidToolOrder)))throw RangeError('merchant facility construction evidence')
   const f=fund(x.owner);f.materials+=x.materials;f.wages+=x.wages;f.workingCapital+=x.workingCapital
  }
  projects.set(x.id,x);sites.add(x.site)
 }
 for(const s of world.toolShipments??[])for(const r of s.royalties??[]){
  const x=projects.get(r.projectId);if(!x||x.site!==s.source||x.owner!==r.owner||x.builtYear>=world.year||!count(r.kits,'royalty kits')||r.payment!==r.kits*facilityRoyaltyPerKit(world))throw RangeError('unverified merchant royalty')
  const a=royalties.get(x.id)??{kits:0,payment:0};a.kits+=r.kits;a.payment+=r.payment;royalties.set(x.id,a);fund(x.owner).royalties+=r.payment
 }
 for(const x of projects.values()){const a=royalties.get(x.id);if((a?.kits??0)>x.slots.smith||x.last.royalties!==(a?.payment??0))throw RangeError('merchant royalty reconciliation')}
 for(const t of world.tiles){
  const id=t.id,actual=snapshot.industrialInventory.get(capital(id)),working=count(snapshot.industrialInventory.get(facilityWorkingId(id)),'facility working stock')
  if(snapshot.industrialInventory.get(facilityMaterialId(id))!==0||snapshot.industrialInventory.get(facilityRoyaltyId(id))!==0||!sites.has(id)&&working!==0)throw RangeError('unbalanced facility escrow')
  if(!world.year)continue
  const x=t.merchantFacilityFund,j=funds.get(id),e=t.tradeProductEvidence
  if(j){if(!x||x.year!==world.year||x.opening!==e.merchantClosing||Object.keys(j).some(k=>x[k]!==j[k])||x.closing!==x.opening+x.royalties-x.materials-x.wages-x.workingCapital||x.closing!==actual)throw RangeError('merchant facility balance mismatch')}
  else if(x||e.merchantClosing!==actual)throw RangeError('unexplained merchant balance')
  const built=builtBySite.get(id)
  if(t.localEconomyEvidence.facilityTransport!==(built?.carrierWorkers??0)||sectors.some(k=>t.facilityEvidence.merchantBuilt[k]!==Number(!!built)))throw RangeError('merchant facility labor mismatch')
 }
}
