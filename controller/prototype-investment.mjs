// Primitive investment: finished goods are explicitly consumed, not created.
// Retain one goods unit for commerce; conversion ratios are provisional.
import {configuredInfrastructureRecovery} from '../engine/src/models/configured-environment.mjs'
import {prototypeTechnologyEffect} from './prototype-science.mjs'
import {roadFundId} from './prototype-corridor-commerce.mjs'
import {fraction} from '../engine/src/models/numeric.mjs'
export function planPrototypeInvestment(world,stock){
 const operations=[],investment=new Map(),infrastructure=new Map(),corridorRoadSpend=new Map()
 if(!world.prototypeInvestment)return {operations,investment,infrastructure,corridorRoadSpend}
 const wars=new Set((world.entities.wars??[]).filter(w=>w.status==='active').flatMap(w=>w.parties))
 for(const t of world.tiles){
  const current=fraction(t.infrastructureCondition,'infrastructure condition'),id='goods:'+t.id
  const available=stock.industrialInventory?.get(id)??0,units=Math.min(10,Math.floor(Math.max(0,available-1)/2))
  const road=prototypeTechnologyEffect(t,'roadcraft'),damaged=current*(wars.has(t.legalOwnerId)?.95:.995)
  const fundId=roadFundId(t.id),fund=world.prototypeCorridorTrade?(stock.industrialInventory?.get(fundId)??0):0,roadFundUnits=Math.min(10,fund)
  if(world.prototypeCorridorTrade){corridorRoadSpend.set(t.id,roadFundUnits);if(roadFundUnits)operations.push({kind:'industrialStockFlow',source:fundId,produced:0,consumed:roadFundUnits,discarded:0})}
  const roadUnits=Math.floor(units/2)+roadFundUnits,capitalUnits=units-Math.floor(units/2)
  if(units)operations.push({kind:'industrialStockFlow',source:id,produced:0,consumed:units,discarded:0})
  investment.set(t.id,capitalUnits*5)
  infrastructure.set(t.id,configuredInfrastructureRecovery({current:damaged,domesticCapacity:Math.min(1,roadUnits/5*(1+road)),aidRate:0,years:1}))
 }
 return {operations,investment,infrastructure,corridorRoadSpend}
}
export function applyPrototypeInvestment(world,plan){
 if(!world.prototypeInvestment)return
 for(const t of world.tiles)t.infrastructureCondition=plan.infrastructure.get(t.id)
}
export function validatePrototypeInvestment(world){
 if(world.prototypeInvestment)for(const t of world.tiles)fraction(t.infrastructureCondition,'infrastructure condition')
}
export function prototypeTransportCapacity(a,b,base){
 if(a.infrastructureCondition===undefined||b.infrastructureCondition===undefined)return base
 return Math.floor(base*(.25+.75*Math.min(a.infrastructureCondition,b.infrastructureCondition))*(1+.25*Math.min(prototypeTechnologyEffect(a,'roadcraft'),prototypeTechnologyEffect(b,'roadcraft'))))
}
