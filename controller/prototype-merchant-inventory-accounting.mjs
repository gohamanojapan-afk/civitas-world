// Integrated 269: perpetual weighted-average acquisition-cost accounting.
// All values are integer scaled goods. No book entry mints usable goods.
// Reconstruct from the authoritative annual physical/cash journal, including
// checkpoints created before accounting was introduced. Unjournaled initial
// stock has an unknown cost, never a fabricated zero cost or profit.
import {count} from '../engine/src/models/numeric.mjs'
import {merchantFoodId,merchantClearingId} from './prototype-merchant-stock.mjs'
import {entrepreneurId} from './prototype-entrepreneur.mjs'
const signed=(n,k)=>{if(!Number.isSafeInteger(n))throw RangeError(k);return n}
const add=(a,b,k)=>count(a+b,k)
function costShare(cost,quantity,removed){
 if(!removed)return 0
 if(cost===null)return null
 // Exact deterministic integer allocation; final withdrawal receives all
 // residual rounding units. BigInt avoids imprecise intermediate products.
 return Number(BigInt(cost)*BigInt(removed)/BigInt(quantity))
}
export function merchantInventoryAccounting({openingQuantity,openingCost,spoilageQuantity,soldQuantity,saleRevenue,purchasedQuantity,purchaseCost}){
 for(const [k,v] of Object.entries({openingQuantity,spoilageQuantity,soldQuantity,saleRevenue,purchasedQuantity,purchaseCost}))count(v,k)
 if(openingCost!==null)count(openingCost,'opening cost')
 if(!openingQuantity&&openingCost!==0||spoilageQuantity>openingQuantity||soldQuantity>openingQuantity-spoilageQuantity||(!soldQuantity)!==(!saleRevenue)||(!purchasedQuantity)!==(!purchaseCost))throw RangeError('invalid merchant inventory accounting movements')
 const spoilageCost=costShare(openingCost,openingQuantity,spoilageQuantity)
 const afterSpoilage=openingCost===null?null:openingCost-spoilageCost
 const costOfSales=costShare(afterSpoilage,openingQuantity-spoilageQuantity,soldQuantity)
 const residualQuantity=openingQuantity-spoilageQuantity-soldQuantity
 const residualCost=!residualQuantity?0:afterSpoilage===null?null:afterSpoilage-costOfSales
 const closingQuantity=add(residualQuantity,purchasedQuantity,'closing quantity')
 const closingCost=residualCost===null?null:add(residualCost,purchaseCost,'closing inventory cost')
 const grossProfit=costOfSales===null?null:signed(saleRevenue-costOfSales,'inventory gross profit')
 const inventoryProfit=grossProfit===null||spoilageCost===null?null:signed(grossProfit-spoilageCost,'inventory profit after spoilage')
 return {openingQuantity,openingCost,spoilageQuantity,spoilageCost,soldQuantity,saleRevenue,costOfSales,grossProfit,inventoryProfit,purchasedQuantity,purchaseCost,closingQuantity,closingCost}
}
const empty=()=>({spoilageQuantity:0,soldQuantity:0,saleRevenue:0,purchasedQuantity:0,purchaseCost:0})
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v===b[i])
// Each sale/purchase is a typed dispatch, delivery and actual goods payment
// in contiguous order. Older journal normalization omits food grade; the
// inventory cost policy intentionally uses a single pooled grain basis.
export function reconstructMerchantBooks(checkpoint,tileIds,worldYear){
 const ids=new Set(tileIds),books=new Map(),net=new Map(),yearly=new Map()
 const ensure=(id,year)=>{
  if(!ids.has(id))throw RangeError('unknown merchant inventory owner')
  if(!yearly.has(id))yearly.set(id,new Map())
  const m=yearly.get(id)
  if(!m.has(year))m.set(year,empty())
  return m.get(year)
 }
 const bump=(id,q)=>net.set(id,signed((net.get(id)??0)+q,'merchant quantity journal'))
 for(const [request,fingerprint] of checkpoint.journal){
  if(!fingerprint.includes('merchant-food:')&&!fingerprint.includes('merchant-clearing:'))continue
  const match=/^tile-agriculture:(\d+)$/.exec(request)
  if(!match)throw RangeError('merchant inventory outside annual transaction')
  const year=Number(match[1])+1
  if(!Number.isSafeInteger(year)||year<1||year>worldYear)throw RangeError('merchant inventory journal year')
  const ops=JSON.parse(fingerprint)
  for(let i=0;i<ops.length;i++){
   const op=ops[i],[kind,from,to,amount]=op
   if(kind==='discardFood'&&from.startsWith('merchant-food:')){
    const id=from.slice(14),r=ensure(id,year)
    if(r.soldQuantity||r.purchasedQuantity)throw RangeError('merchant spoilage order')
    r.spoilageQuantity=add(r.spoilageQuantity,to,'merchant spoilage');bump(id,-to);continue
   }
   if(kind==='dispatchFood'&&(from.startsWith('merchant-food:')||to.startsWith('merchant-clearing:'))){
    const sale=from.startsWith('merchant-food:'),id=sale?from.slice(14):to.slice(18),r=ensure(id,year)
    const clearing=merchantClearingId(id),goods='goods:'+id,capital=entrepreneurId(id),stock=merchantFoodId(id)
    const delivery=ops[i+1],payment=ops[i+2],paid=payment?.[3]
    if(!amount||!Number.isSafeInteger(paid)||paid<=0||!same(op,['dispatchFood',sale?stock:id,clearing,amount])||!same(delivery,['deliverFood',clearing,sale?id:stock,amount])||!same(payment,['moveIndustrialStock',sale?goods:capital,sale?capital:goods,paid]))throw RangeError('merchant inventory settlement journal')
    if(sale){if(r.purchasedQuantity)throw RangeError('merchant sale after purchase');r.soldQuantity=add(r.soldQuantity,amount,'merchant sale qty');r.saleRevenue=add(r.saleRevenue,paid,'merchant sale cash');bump(id,-amount)}
    else{r.purchasedQuantity=add(r.purchasedQuantity,amount,'merchant purchase qty');r.purchaseCost=add(r.purchaseCost,paid,'merchant purchase cash');bump(id,amount)}
    i+=2;continue
   }
   if((kind==='deliverFood'||kind==='dispatchFood'||kind==='recordHarvest'||kind==='consumeFood'||kind==='loseFoodInTransit')&&op.slice(1).some(v=>typeof v==='string'&&(v.startsWith('merchant-food:')||v.startsWith('merchant-clearing:'))))throw RangeError('unexpected merchant inventory journal movement')
  }
 }
 for(const id of tileIds){
  const actual=count(checkpoint.state.food.get(merchantFoodId(id))??0,'merchant inventory quantity')
  let quantity=count(actual-(net.get(id)??0),'implied initial merchant quantity'),cost=quantity?null:0
  const years=yearly.get(id)??new Map()
  for(const [year,flows] of years){
   if(year===worldYear)continue
   const r=merchantInventoryAccounting({openingQuantity:quantity,openingCost:cost,...flows})
   quantity=r.closingQuantity;cost=r.closingCost
  }
  const r=merchantInventoryAccounting({openingQuantity:quantity,openingCost:cost,...(years.get(worldYear)??empty())})
  if(r.closingQuantity!==actual)throw RangeError('merchant inventory journal quantity reconciliation')
  if(r.openingQuantity||r.purchasedQuantity)books.set(id,{year:worldYear,...r})
 }
 return books
}
function accountRows(world,checkpoint){
 const rows=reconstructMerchantBooks(checkpoint,world.tiles.map(t=>t.id),world.year)
 for(const t of world.tiles){
  const e=rows.get(t.id),opening=t.merchantOpeningEvidence,harvest=t.merchantHarvestEvidence
  if(!e){if(opening?.opening||harvest?.quantity)throw RangeError('missing merchant inventory journal evidence');continue}
  if(e.openingQuantity!==(opening?.opening??0)||e.spoilageQuantity!==(opening?.spoilage??0)||e.soldQuantity!==(opening?.quantity??0)||e.saleRevenue!==(opening?.payment??0)||e.purchasedQuantity!==(harvest?.quantity??0)||e.purchaseCost!==(harvest?.payment??0))throw RangeError('merchant inventory accounting evidence mismatch')
  const r=t.entrepreneurEvidence
  if(!r)throw RangeError('missing merchant cash evidence')
  e.openingWorkingAssets=e.openingCost===null?null:add(r.opening,e.openingCost,'opening working assets')
  e.closingWorkingAssets=e.closingCost===null?null:add(r.closing,e.closingCost,'closing working assets')
  e.workingAssetsChange=e.openingWorkingAssets===null||e.closingWorkingAssets===null?null:signed(e.closingWorkingAssets-e.openingWorkingAssets,'working assets change')
  if(e.workingAssetsChange!==null&&e.inventoryProfit!==null&&e.workingAssetsChange!==r.contributed+r.profit+e.inventoryProfit+(r.warehouseRevenue??0)-(r.investmentSpent??0)-(r.warehouseSpent??0))throw RangeError('merchant working asset reconciliation')
 }
 return rows
}
export function applyMerchantInventoryAccounting(world,checkpoint,policy){
 if(policy!=='owned')return
 const rows=accountRows(world,checkpoint)
 if(rows.size||world.prototypeMerchantInventoryAccounting===1)world.prototypeMerchantInventoryAccounting=1
 for(const t of world.tiles){const r=rows.get(t.id);if(r)t.merchantInventoryAccounting=r;else delete t.merchantInventoryAccounting}
}
export function validateMerchantInventoryAccounting(world,checkpoint,policy='legacy'){
 const version=world.prototypeMerchantInventoryAccounting
 if(version===undefined){
  // Explicit backward compatibility for pre-accounting checkpoints. The next
  // real annual commit reconstructs any known basis from the journal.
  if(world.tiles.some(t=>t.merchantInventoryAccounting!==undefined))throw RangeError('merchant accounting version missing')
  return
 }
 if(version!==1||policy!=='owned'||!world.year)throw RangeError('merchant inventory accounting policy')
 const rows=accountRows(world,checkpoint)
 for(const t of world.tiles){
  const expected=rows.get(t.id),actual=t.merchantInventoryAccounting
  if(!expected){if(actual!==undefined)throw RangeError('unexpected merchant accounting evidence');continue}
  if(!actual||Object.keys(actual).length!==Object.keys(expected).length||Object.keys(expected).some(k=>!Object.hasOwn(actual,k)||actual[k]!==expected[k]))throw RangeError('merchant inventory accounting evidence mismatch')
 }
}
