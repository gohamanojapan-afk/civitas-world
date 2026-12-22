// Synthetic four-region fixture, NOT geographical calibration or annual integration.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {sectorOrderAccounts,planFundedSectorOrders,commitFundedSectorOrders,refundUnfilledSectorOrders} from './prototype-funded-sector-orders.mjs'
const c=(pool,id,perLot)=>({pool,id,perLot})
export function createSectorOrderFixture(){
 const requests=[
  {id:'harvest',site:'farm',sector:'farm',employer:'goods:farm',buyer:'goods:industry',requestedLots:10,workDaysPerLot:10,wagePerDay:5,operatingGoodsPerLot:20,buyerGoodsPerLot:120,claims:[c('capacity','land',1),c('capacity','water',1)]},
  {id:'extract',site:'mine',sector:'mine',employer:'goods:mine',buyer:'goods:industry',requestedLots:8,workDaysPerLot:10,wagePerDay:6,operatingGoodsPerLot:10,buyerGoodsPerLot:140,claims:[c('capacity','mine',1),c('reserves','ore',2)]},
  {id:'smith',site:'industry',sector:'craft',employer:'goods:industry',buyer:'goods:farm',requestedLots:4,workDaysPerLot:10,wagePerDay:5,operatingGoodsPerLot:10,buyerGoodsPerLot:160,claims:[c('capacity','smith',1),c('industrialInventory','tool-metal:industry',2)]},
  {id:'freight',site:'industry',sector:'transport',employer:'merchant-capital:industry',buyer:'goods:workers',requestedLots:10,workDaysPerLot:5,wagePerDay:6,operatingGoodsPerLot:20,buyerGoodsPerLot:90,claims:[c('capacity','route',1000000),c('food','farm',1000000)]}
 ]
 const capacity=new Map([['land',6],['water',4],['mine',3],['smith',2],['route',3000000]])
 const protectedGoods=new Map([['goods:farm',200],['goods:industry',200]])
 const snapshot={population:new Map([['farm',150],['mine',30],['workers',20],['industry',250]]),food:new Map([['farm',200000000]]),inTransit:new Map(),reserves:new Map([['ore',12]]),accounts:new Map(),industrialInventory:new Map([['goods:farm',1000],['goods:mine',600],['goods:industry',2000],['goods:workers',500],['merchant-capital:industry',400],['tool-metal:industry',6],...sectorOrderAccounts(requests.map(r=>r.id))])}
 return {snapshot,requests,capacity,protectedGoods}
}
export function runSectorOrderFixture(){
 const {snapshot,...inputs}=createSectorOrderFixture(),ledger=new ConservationLedger(snapshot)
 const plan=planFundedSectorOrders(snapshot,inputs)
 commitFundedSectorOrders(ledger,'post',plan,inputs.capacity)
 const posted=ledger.snapshot()
 ledger.commit('cancel',refundUnfilledSectorOrders(ledger,'post'))
 return {plan,snapshot,posted,refunded:ledger.snapshot()}
}
