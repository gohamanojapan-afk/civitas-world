import {planEntrepreneurStorage,applyEntrepreneurStorage} from './prototype-entrepreneur-storage.mjs'
import {planEntrepreneurEquipment,applyEntrepreneurEquipment} from './prototype-entrepreneur-equipment.mjs'
// Primitive investment: finished goods are explicitly consumed, not created.
// Historical ordinary investment keeps one whole good; food-first regimes
// additionally protect the next estimated household food expenditure.
import {configuredInfrastructureRecovery} from '../engine/src/models/configured-environment.mjs'
import {prototypeTechnologyEffect} from './prototype-science.mjs'
import {roadFundId,foodFirstRoadAllocation} from './prototype-corridor-commerce.mjs'
import {transportGrowthOrder,transportEquipmentBonus} from './prototype-transport-growth.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
import {fraction,count} from '../engine/src/models/numeric.mjs'
export function planPrototypeInvestment(world,stock,{exchanges=[],foodEvidence=new Map(),priceQuotes=null,dailyEnergy=2200,publicRoadGains=new Map(),transportDemand=new Map(),householdRows=new Map(),quarterly=null,closingClassification=null,merchantOptions=null}={}){
 const operations=[],investment=new Map(),infrastructure=new Map(),corridorRoadSpend=new Map(),corridorRoadAllocation=new Map(),transportGrowth=new Map()
 if(!world.prototypeInvestment)return {operations,investment,infrastructure,corridorRoadSpend,corridorRoadAllocation,transportGrowth}
 const scale=goodsScale(world),foodFirst=world.prototypeCorridorTrade?.allocation==='food-first',income=new Map(),payments=new Map()
 const add=(m,id,n)=>m.set(id,count((m.get(id)??0)+n,'annual goods'))
 if(foodFirst)for(const x of exchanges){
  add(payments,x.recipient,x.corridorTrade?x.buyerGoods:x.goods+(x.carrierFees??[]).reduce((n,f)=>n+f.goods,0))
  for(const r of x.corridorReceipts??[]){const a=income.get(r.tileId)??{freight:0,margin:0};a.freight=count(a.freight+r.freightGoods,'freight');a.margin=count(a.margin+r.marginGoods,'margin');income.set(r.tileId,a)}
 }
 const wars=new Set((world.entities.wars??[]).filter(w=>w.status==='active').flatMap(w=>w.parties))
 for(const t of world.tiles){
  const current=fraction(t.infrastructureCondition,'infrastructure condition'),id='goods:'+t.id
  let available=stock.industrialInventory?.get(id)??0,protectedGoods=scale
  const road=prototypeTechnologyEffect(t,'roadcraft'),damaged=current*(wars.has(t.legalOwnerId)?.95:.995)
  const fundId=roadFundId(t.id),fund=world.prototypeCorridorTrade?(stock.industrialInventory?.get(fundId)??0):0
  let added=0
  if(foodFirst){
   const e=foodEvidence.get(t.id);if(!e||!priceQuotes?.has(t.id))throw RangeError('missing actual annual food evidence for investment')
   const pop=stock.population.get(t.id),forecast=Math.floor(e.harvest*world.prototypeFoodCommerce.forecastShare*Math.min(1,pop/Math.max(1,e.openingPopulation))),need=Math.max(0,Math.ceil(pop*dailyEnergy*360)-stock.food.get(t.id)-forecast)
   const reserve=count(Math.ceil(need*priceQuotes.get(t.id).foodQuote*scale/world.prototypeFoodCommerce.maxKcalPerGoods),'next food reserve'),unmet=count(e.unmet,'actual unmet food')
   const a={unmet,reserve,available,...(income.get(t.id)??{freight:0,margin:0}),foodSpent:payments.get(t.id)??0,scale}
   added=foodFirstRoadAllocation(a);corridorRoadAllocation.set(t.id,{...a,roadGoods:added})
   if(added){operations.push({kind:'moveIndustrialStock',from:id,to:fundId,amount:added});available-=added}
   // Do not consume purchasing power for unrelated capital/roads while
   // current nutrition is unmet; keep at least next year's estimated cost.
   protectedGoods=unmet>0?available:Math.max(scale,reserve)
  }
  if(world.prototypeTransportGrowth){
   const a=corridorRoadAllocation.get(t.id),l=householdRows.get(t.id)
   if(!l)throw RangeError('transport growth requires local labor evidence')
   const g=transportGrowthOrder({opening:t.transportEquipmentUnits,unserved:transportDemand.get(t.id)??0,perWorker:world.prototypeFoodCommerce.perWorkingAgeKcal,unmet:a.unmet,reserve:protectedGoods,available,freight:a.freight,margin:a.margin,foodSpent:a.foodSpent,roads:added,workers:l.remaining,scale,policy:world.prototypeTransportGrowth})
   if(g.spent){operations.push({kind:'industrialStockFlow',source:id,produced:0,consumed:g.spent,discarded:0});available-=g.spent}
   // Construction is performed by previously unassigned workers, not by
   // workers already farming/transporting/retailing this year.
   l.transportConstruction=g.built;l.remaining-=g.built
   transportGrowth.set(t.id,{...g,year:world.year+1})
  }
  const units=Math.min(10,Math.floor(Math.max(0,available-protectedGoods)/(2*scale)))
  const roadFundUnits=foodFirst&&corridorRoadAllocation.get(t.id).unmet>0?0:Math.min(10*scale,fund+added)
  if(world.prototypeCorridorTrade){corridorRoadSpend.set(t.id,roadFundUnits);if(roadFundUnits)operations.push({kind:'industrialStockFlow',source:fundId,produced:0,consumed:roadFundUnits,discarded:0})}
  const roadUnits=Math.floor(units/2)+roadFundUnits/scale,capitalUnits=units-Math.floor(units/2)
  if(units)operations.push({kind:'industrialStockFlow',source:id,produced:0,consumed:units*scale,discarded:0})
  investment.set(t.id,capitalUnits*5)
  infrastructure.set(t.id,configuredInfrastructureRecovery({current:Math.min(1,damaged+(publicRoadGains.get(t.id)??0)),domesticCapacity:Math.min(1,roadUnits/5*(1+road)),aidRate:0,years:1}))
 }
 const entrepreneurEquipment=planEntrepreneurEquipment(world,stock,householdRows,foodEvidence,quarterly)
 operations.push(...entrepreneurEquipment.operations)
 const entrepreneurStorage=planEntrepreneurStorage(world,stock,operations,householdRows,foodEvidence,quarterly,entrepreneurEquipment,closingClassification,priceQuotes,merchantOptions)
 operations.push(...entrepreneurStorage.operations)
 return {operations,investment,infrastructure,corridorRoadSpend,corridorRoadAllocation,transportGrowth,entrepreneurEquipment,entrepreneurStorage}
}
export function applyPrototypeInvestment(world,plan){
 if(!world.prototypeInvestment)return
 for(const t of world.tiles){t.infrastructureCondition=plan.infrastructure.get(t.id);if(world.prototypeTransportGrowth){const e=plan.transportGrowth.get(t.id);t.transportEquipmentUnits=e.closing;t.transportGrowthEvidence=e}}
 applyEntrepreneurEquipment(world,plan.entrepreneurEquipment)
 applyEntrepreneurStorage(world,plan.entrepreneurStorage)
}
export function validatePrototypeInvestment(world){
 if(world.prototypeInvestment)for(const t of world.tiles)fraction(t.infrastructureCondition,'infrastructure condition')
}
export function prototypeTransportCapacity(a,b,base,perWorker=0){
 if(a.infrastructureCondition===undefined||b.infrastructureCondition===undefined)return base
 const road=Math.floor(base*(.25+.75*Math.min(a.infrastructureCondition,b.infrastructureCondition))*(1+.25*Math.min(prototypeTechnologyEffect(a,'roadcraft'),prototypeTechnologyEffect(b,'roadcraft'))))
 return Math.max(road,Math.min(base,road+transportEquipmentBonus(a,b,perWorker)))
}

