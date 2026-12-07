import {ConservationLedger} from './conservation.mjs'
import {count} from '../models/numeric.mjs'
// Caller verifies ownership, commodity identity, currency, bank identity and agreed price.
// All quantities in integer commodity units; price in integer currency minor units.
export function commodityTradeProposal(snapshot,trades){
 if(!Array.isArray(trades)||!trades.length)throw new RangeError('trades required')
 const preview=new ConservationLedger(snapshot),operations=[],results=[]
 const ids=new Set()
 for(const trade of trades){
 if(typeof trade.id!=='string'||!trade.id||ids.has(trade.id))throw new RangeError('invalid trade ID')
 ids.add(trade.id)
 const quantity=count(trade.quantity,'quantity')
 if(quantity===0||trade.sellerStock===trade.buyerStock||typeof trade.unitPrice!=='bigint'||trade.unitPrice<0n)throw new RangeError('invalid trade')
 if(!['sameBankDepositPayment','interbankDepositPayment'].includes(trade.payment.kind))throw new RangeError('unsupported settlement')
 const cost=BigInt(quantity)*trade.unitPrice
 const ops=[{kind:'moveIndustrialStock',from:trade.sellerStock,to:trade.buyerStock,amount:quantity},{...trade.payment,amount:cost}]
 preview.commit('trade:'+trade.id,ops);operations.push(...ops);results.push({id:trade.id,quantity,cost})
 }
 return {operations,results,next:preview.snapshot()}
}
