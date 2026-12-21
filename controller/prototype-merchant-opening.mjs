import {merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'
import {planMerchantOpening} from './prototype-merchant-cycle.mjs'
import {merchantSettlementOperations} from './prototype-merchant-settlement.mjs'
import {prepareClassifiedMerchantSettlement} from './prototype-merchant-classified-settlement.mjs'
import {climateFoodLossRates} from './prototype-food-climate.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'

// Explicit demand and handling limits come from the regional planner.
// Returns a candidate checkpoint and classification, without mutating world.
export function planMerchantRegionalOpening(world,checkpoint,{tileId,demand,handling,quote,scale,baseLot,buyerReserve=0,spoilageAlreadyApplied=false}){
 const tile=world.tiles.find(t=>t.id===tileId)
 if(!tile||!world.prototypeEntrepreneurStorage)throw RangeError('merchant storage required')
 const s=checkpoint.state,stockId=merchantFoodId(tileId),clearing=merchantClearingId(tileId),buyer='goods:'+tileId,merchant=entrepreneurId(tileId)
 if(!s.food.has(stockId)||s.inTransit.get(clearing)!==0||!s.industrialInventory.has(buyer)||!s.industrialInventory.has(merchant))throw RangeError('merchant accounts missing')
 if(!Number.isSafeInteger(buyerReserve)||buyerReserve<0)throw RangeError('buyer reserve')
 const stock=s.food.get(stockId),lossRate=spoilageAlreadyApplied?0:climateFoodLossRates(tile.foodClimate,world.prototypeEntrepreneurStorage.storageFactor)[2]
 const plan=planMerchantOpening({tileId,stock,lossRate,demand,handling,quote,scale,baseLot,buyerCash:Math.max(0,s.industrialInventory.get(buyer)-buyerReserve)})
 const operations=[...plan.spoilage.operations,...merchantSettlementOperations({fromFood:stockId,toFood:tileId,clearing,payer:buyer,payee:merchant,quantity:plan.sale.quantity,payment:plan.sale.payment})]
 return {plan,operations}
}
export function prepareMerchantRegionalOpening(world,checkpoint,input){
 const {plan,operations}=planMerchantRegionalOpening(world,checkpoint,input)
 const {tileId}=input
 if(!operations.length)return {plan,ledgerCheckpoint:checkpoint,classification:world.prototypeFoodClassification,operations:[]}
 return {plan,...prepareClassifiedMerchantSettlement(world,checkpoint,'merchant-opening:'+world.year+':'+tileId,operations)}
}
