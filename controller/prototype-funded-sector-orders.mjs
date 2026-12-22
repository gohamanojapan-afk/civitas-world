// NS004a: funded private production/freight job postings. The caller supplies
// real buyer quantities, opening resource accounts and physical capacity
// evidence. No forecast is a sale, no hiring or production is committed here.
// Capacity + physical inputs are reserved in the *batch plan*, not consumed.
import {count} from '../engine/src/models/numeric.mjs'
import {fundedJobLotLimit} from '../engine/src/models/funded-job-lots.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
const sectors=new Set(['farm','mine','craft','transport'])
const isEscrow=id=>id.startsWith('sector-payroll:')||id.startsWith('sector-buyer:')
const pools=new Set(['food','reserves','industrialInventory','capacity'])
const key=(pool,id)=>JSON.stringify([pool,id])
const textId=(v,k)=>{if(typeof v!=='string'||!v)throw RangeError(k);return v}
const amount=(n,k)=>count(n,k)
export const sectorPayrollEscrow=id=>'sector-payroll:'+id
export const sectorBuyerEscrow=id=>'sector-buyer:'+id
export const sectorOrderAccounts=ids=>ids.flatMap(id=>[[sectorPayrollEscrow(id),0],[sectorBuyerEscrow(id),0]])
function normalize(r){
 for(const k of ['id','site','employer','buyer'])textId(r[k],k)
 if(!sectors.has(r.sector)||r.employer===r.buyer)throw RangeError('invalid private sector order')
 for(const k of ['requestedLots','workDaysPerLot','wagePerDay','operatingGoodsPerLot','buyerGoodsPerLot'])amount(r[k],k)
 if(!r.requestedLots||!r.workDaysPerLot||!r.wagePerDay||!r.buyerGoodsPerLot||!Array.isArray(r.claims)||!r.claims.length)throw RangeError('positive funded lot and physical claims required')
 const claims=new Map()
 for(const c of r.claims){
  if(!pools.has(c.pool)||!textId(c.id,'claim id')||!amount(c.perLot,'resource per lot'))throw RangeError('invalid resource claim')
  const k=key(c.pool,c.id),prev=claims.get(k)
  claims.set(k,{pool:c.pool,id:c.id,perLot:amount((prev?.perLot??0)+c.perLot,'merged physical claim')})
 }
 // At least one actual capacity constraint is mandatory for every industry.
 if(![...claims.values()].some(c=>c.pool==='capacity'))throw RangeError('physical capacity evidence required')
 if(r.sector==='mine'&&![...claims.values()].some(c=>c.pool==='reserves'))throw RangeError('mine reserve required')
 if(r.sector==='craft'&&![...claims.values()].some(c=>c.pool==='industrialInventory'))throw RangeError('craft material required')
 if(r.sector==='transport'&&![...claims.values()].some(c=>c.pool==='food'||c.pool==='industrialInventory'))throw RangeError('physical cargo required')
 const wage=amount(r.workDaysPerLot*r.wagePerDay,'wage per lot'),cost=amount(wage+r.operatingGoodsPerLot,'employer costs')
 return {...r,claims:[...claims.values()],wage,cost,margin:r.buyerGoodsPerLot-cost}
}
// Reuses the existing ledger's real industrial goods accounts (as in paid
// tool preorders). Only a deterministic batch may share the reservation book;
// future matching must consume/release the same physical claims, not repost.
export function planFundedSectorOrders(snapshot,{requests,capacity,protectedGoods=new Map(),purchaseDemand=null}){
 if(!Array.isArray(requests)||!(capacity instanceof Map)||!(protectedGoods instanceof Map))throw TypeError('order batch maps required')
 if(purchaseDemand!==null&&!(purchaseDemand instanceof Map))throw TypeError('purchase demand map required')
 const demandRemaining=purchaseDemand===null?null:new Map(purchaseDemand)
 if(demandRemaining)for(const [id,n] of demandRemaining){textId(id,'demand id');amount(n,'purchase demand')}
 const candidates=requests.map(normalize),ids=new Set(candidates.map(r=>r.id))
 if(ids.size!==candidates.length)throw RangeError('duplicate sector order id')
 for(const r of candidates){
  if(demandRemaining){if(!demandRemaining.has(r.demandId)||!amount(r.demandUnitsPerLot,'demand units per lot'))throw RangeError('known purchase demand required')}
  else if(r.demandId!==undefined||r.demandUnitsPerLot!==undefined)throw RangeError('purchase demand book required')
 }
 const moneyAccounts=new Set(candidates.flatMap(r=>[r.employer,r.buyer])),escrows=new Set(candidates.flatMap(r=>[sectorPayrollEscrow(r.id),sectorBuyerEscrow(r.id)]))
 const opening=new Map(),stock=new Map(snapshot.industrialInventory),remaining=new Map(),claimsOpening=new Map()
 for(const id of moneyAccounts){if(isEscrow(id))throw RangeError('escrow used as funding account');opening.set(id,amount(stock.get(id),'real funding balance'));amount(protectedGoods.get(id)??0,'protected goods')}
 for(const id of escrows){if(stock.get(id)!==0)throw RangeError('zero opening escrow account required');opening.set(id,0)}
 const source=c=>c.pool==='capacity'?capacity:snapshot[c.pool]
 for(const r of candidates)for(const c of r.claims){
  if(c.pool==='industrialInventory'&&(moneyAccounts.has(c.id)||isEscrow(c.id)))throw RangeError('material account overlaps funding')
  const k=key(c.pool,c.id),v=amount(source(c)?.get(c.id),'physical resource balance')
  if(!remaining.has(k)){remaining.set(k,v);claimsOpening.set(k,{pool:c.pool,id:c.id,amount:v})}
 }
 const spendable=id=>Math.max(0,stock.get(id)-(protectedGoods.get(id)??0)),operations=[],orders=[],rejected=[]
 const move=(from,to,n)=>{if(n){stock.set(from,amount(stock.get(from)-n,'escrow debit'));stock.set(to,amount(stock.get(to)+n,'escrow credit'));operations.push({kind:'moveIndustrialStock',from,to,amount:n})}}
 // Provisional private-sector priority: highest forecast margin per labor day;
 // tie-break by permanent request ID; no hidden random or arbitrary iteration.
 candidates.sort((a,b)=>{const delta=BigInt(b.margin)*BigInt(a.workDaysPerLot)-BigInt(a.margin)*BigInt(b.workDaysPerLot);return delta>0n?1:delta<0n?-1:a.id.localeCompare(b.id)})
 for(const r of candidates){
  const employerBudget=spendable(r.employer),buyerBudget=spendable(r.buyer)
  const limits=r.claims.map(c=>Math.floor(remaining.get(key(c.pool,c.id))/c.perLot))
  const demandLimit=demandRemaining?Math.floor(demandRemaining.get(r.demandId)/r.demandUnitsPerLot):r.requestedLots
  if(demandRemaining)limits.push(demandLimit)
  const lots=r.margin>0?fundedJobLotLimit({requestedLots:r.requestedLots,employerBudget,buyerBudget,employerCostPerLot:r.cost,buyerCostPerLot:r.buyerGoodsPerLot,resourceLimits:limits}):0
  if(!lots){
   rejected.push({id:r.id,sector:r.sector,reason:r.margin<=0?'nonpositive-margin':buyerBudget<r.buyerGoodsPerLot?'buyer-unfunded':employerBudget<r.cost?'employer-unfunded':!demandLimit?'demand-filled':'physical-limit'})
   continue
  }
  if(demandRemaining)demandRemaining.set(r.demandId,amount(demandRemaining.get(r.demandId)-lots*r.demandUnitsPerLot,'remaining purchase demand'))
  const wageGoods=amount(lots*r.wage,'wage escrow'),operatingGoods=amount(lots*r.operatingGoodsPerLot,'operating escrow'),employerGoods=amount(wageGoods+operatingGoods,'employer escrow'),buyerGoods=amount(lots*r.buyerGoodsPerLot,'buyer escrow')
  const claims=r.claims.map(c=>({...c,amount:amount(c.perLot*lots,'claim amount')}))
  for(const c of claims){const k=key(c.pool,c.id);remaining.set(k,amount(remaining.get(k)-c.amount,'remaining resource'))}
  move(r.employer,sectorPayrollEscrow(r.id),employerGoods);move(r.buyer,sectorBuyerEscrow(r.id),buyerGoods)
  orders.push({id:r.id,site:r.site,sector:r.sector,employer:r.employer,buyer:r.buyer,lots,requestedLots:r.requestedLots,workDays:amount(lots*r.workDaysPerLot,'requested worker days'),workDaysPerLot:r.workDaysPerLot,wagePerDay:r.wagePerDay,wageGoods,operatingGoods,employerGoods,buyerGoods,expectedMargin:amount(buyerGoods-employerGoods,'expected margin'),claims,employerBudget,buyerBudget,...(demandRemaining?{demandId:r.demandId,demandUnitsPerLot:r.demandUnitsPerLot}: {})})
 }
 // Preview validates exact real funds; no physical output, wage, food or
 // population moves at this stage.
 const ledger=new ConservationLedger(snapshot)
 if(operations.length)ledger.commit('funded-sector-post-preview',operations)
 return {orders,rejected,operations,opening,claimsOpening,remaining,next:ledger.snapshot(),...(demandRemaining?{demandRemaining}: {})}
}
// Caller controls physical capacity: compare it again at posting, not just
// funding. One batch's reservation book must be handed into NS005 matching.
export function commitFundedSectorOrders(ledger,requestId,plan,capacity){
 if(!plan.operations.length)return {skipped:true}
 const checkpoint=ledger.checkpoint()
 if(checkpoint.journal.some(([id])=>id===requestId))return ledger.commit(requestId,plan.operations)
 for(const [id,v] of plan.opening)if(checkpoint.state.industrialInventory.get(id)!==v)throw RangeError('funding changed since posting plan')
 for(const c of plan.claimsOpening.values())if((c.pool==='capacity'?capacity:checkpoint.state[c.pool]).get(c.id)!==c.amount)throw RangeError('physical capacity changed since posting plan')
 for(const c of plan.marketOpening?.values()??[])if(checkpoint.state[c.pool]?.get(c.id)!==c.amount)throw RangeError('market inventory changed since posting plan')
 return ledger.commit(requestId,plan.operations)
}
// Cancel only a recorded posting. Return money to original depositors, never
// to recipients supplied by the caller. Matching must use another settlement path.
export function refundUnfilledSectorOrders(ledger,postingRequestId){
 const {state,journal}=ledger.checkpoint(),entry=journal.find(([id])=>id===postingRequestId)
 if(!entry)throw RangeError('unknown posting')
 const posted=JSON.parse(entry[1]),pairs=new Map(),operations=[]
 for(const [kind,from,to,goods] of posted){
  if(kind!=='moveIndustrialStock'||isEscrow(from)||!isEscrow(to)||!goods||state.industrialInventory.get(to)!==goods)throw RangeError('not an intact unfilled posting')
  const split=to.indexOf(':'),id=to.slice(split+1),type=to.slice(0,split),pair=pairs.get(id)??new Map()
  if(pair.has(type))throw RangeError('duplicate escrow deposit')
  pair.set(type,from);pairs.set(id,pair)
  operations.push({kind,from:to,to:from,amount:goods})
 }
 for(const pair of pairs.values())if(pair.size!==2||pair.get('sector-payroll')===pair.get('sector-buyer'))throw RangeError('invalid posting pair')
 return operations
}
