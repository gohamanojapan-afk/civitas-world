// Read-only reconciliation of actual goods:<tile> settlement assets through
// the authorized annual journal. A local income clearing transfer is not new
// purchasing power. Separate material creation/use from asset relocation.
import {FOOD_ACCESS_REGIONS} from './food-access-diagnostics.mjs'
import {goodsScale} from './prototype-goods-units.mjs'
const zero=()=>({received:0n,paid:0n,produced:0n,consumed:0n,discarded:0n,capitalized:0n,counterparties:{}})
const type=id=>id.startsWith('goods:')?'household-other-or-same':id.startsWith('local-income:')?'local-income':id.startsWith('public-treasury:')?'public-treasury':id.startsWith('merchant-capital:')?'merchant-capital':id.startsWith('transport-investment:')?'road-fund':id.startsWith('worker-savings:')?'worker-savings':id.startsWith('entrepreneur-capital:')?'entrepreneur-capital':'other-reserve'
const val=(inv,id)=>BigInt(inv.get(id)??0)
const str=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='bigint'?v.toString():v]))
const add=(o,k,v)=>{o[k]+=BigInt(v)}
function transfer(x,k,id,n){
 add(x,k,n);const r=x.counterparties[type(id)]??={received:0n,paid:0n};add(r,k,n)
}
function merge(a,b){
 for(const k of ['received','paid','produced','consumed','discarded','capitalized'])a[k]+=b[k]
 for(const [k,v] of Object.entries(b.counterparties)){const q=a.counterparties[k]??={received:0n,paid:0n};q.received+=v.received;q.paid+=v.paid}
}
const encode=row=>({...str(row),counterparties:Object.fromEntries(Object.entries(row.counterparties).map(([k,v])=>[k,str(v)]))})
const net=x=>x.received-x.paid+x.produced-x.consumed-x.discarded-x.capitalized
export function auditPurchasingPower(world,before,after,stages,selection){
 const ids=world.tiles.map(t=>t.id),accounts=new Map(ids.map(id=>['goods:'+id,id])),balance=new Map(ids.map(id=>[id,val(before.industrialInventory,'goods:'+id)]))
 const adjacent=new Set(selection.adjacent),deficit=new Set(selection.deficit),surplus=new Set(selection.surplus)
 const cohorts=[{name:'all',ids},{name:'adjacent-deficit',ids:ids.filter(id=>adjacent.has(id))},{name:'other-deficit',ids:ids.filter(id=>deficit.has(id)&&!adjacent.has(id))},{name:'surplus',ids:ids.filter(id=>surplus.has(id))}]
 for(const r of FOOD_ACCESS_REGIONS){
  const local=world.tiles.filter(t=>(t.referenceRegionId??t.regionId)===r.referenceRegionId).map(t=>t.id)
  if(local.length){cohorts.push({name:r.label+'-deficit',ids:local.filter(id=>deficit.has(id))});if(local.some(id=>adjacent.has(id)))cohorts.push({name:r.label+'-adjacent-deficit',ids:local.filter(id=>adjacent.has(id))})}
 }
 const sampled=new Set([...adjacent,...world.tiles.filter(t=>FOOD_ACCESS_REGIONS.some(r=>r.referenceRegionId===(t.referenceRegionId??t.regionId))&&deficit.has(t.id)).map(t=>t.id)])
 const perTile=new Map([...sampled].map(id=>[id,{id,adjacentSurplus:adjacent.has(id),opening:balance.get(id).toString(),balances:{},flows:zero()}]))
 const out=cohorts.filter(c=>c.ids.length).map(c=>({...c,stages:[],annual:zero()}))
 const sum=(c,m)=>c.ids.reduce((n,id)=>n+m.get(id),0n)
 let expectedPreHarvest=null
 for(const {name,operations} of stages){
  const flows=new Map(),get=id=>{if(!flows.has(id))flows.set(id,zero());return flows.get(id)}
  for(const op of operations){
   if(op.kind==='moveIndustrialStock'&&op.from!==op.to){
    const from=accounts.get(op.from),to=accounts.get(op.to)
    if(from!==undefined)transfer(get(from),'paid',op.to,op.amount)
    if(to!==undefined)transfer(get(to),'received',op.from,op.amount)
   }else if(op.kind==='industrialStockFlow'&&accounts.has(op.source)){
    const x=get(accounts.get(op.source));add(x,'produced',op.produced);add(x,'consumed',op.consumed);add(x,'discarded',op.discarded)
   }else if(op.kind==='capitalizeIndustrialGoods'){
    if(accounts.has(op.from))add(get(accounts.get(op.from)),'capitalized',op.amount)
    if(accounts.has(op.reserve))transfer(get(accounts.get(op.reserve)),'received',op.from,op.amount)
   }
  }
  if(name==='harvest-private-commerce')expectedPreHarvest=[...deficit].reduce((n,id)=>n+balance.get(id),0n)
  const opening=new Map(balance)
  for(const [id,x] of flows){const n=balance.get(id)+net(x);if(n<0n)throw Error('negative settlement audit balance');balance.set(id,n)}
  for(const c of out){
   const flow=zero();for(const id of c.ids)if(flows.has(id))merge(flow,flows.get(id))
   const a=sum(c,opening),b=sum(c,balance);if(a+net(flow)!==b)throw Error('settlement audit stage imbalance')
   merge(c.annual,flow)
   c.stages.push({name,opening:a.toString(),closing:b.toString(),zeroBalances:c.ids.filter(id=>balance.get(id)===0n).length,positiveToZero:c.ids.filter(id=>opening.get(id)>0n&&balance.get(id)===0n).length,zeroToPositive:c.ids.filter(id=>opening.get(id)===0n&&balance.get(id)>0n).length,...encode(flow)})
  }
  for(const [id,r] of perTile){r.balances[name]=balance.get(id).toString();if(flows.has(id))merge(r.flows,flows.get(id))}
 }
 for(const id of ids)if(balance.get(id)!==val(after.industrialInventory,'goods:'+id))throw Error('settlement audit final ledger mismatch')
 if(expectedPreHarvest!==BigInt(selection.deficitGoods))throw Error('pre-harvest funding audit mismatch')
 const reserves=(snapshot,c)=>Object.fromEntries(['public-treasury:','merchant-capital:','transport-investment:',...(world.prototypeWorkerMarket?['worker-savings:']:[]),...(world.prototypeEntrepreneur?['entrepreneur-capital:']:[])].map(prefix=>[prefix.slice(0,-1),c.ids.reduce((n,id)=>n+val(snapshot.industrialInventory,prefix+id),0n).toString()]))
 return {schema:'civitas-purchasing-power-v1',scope:'real authorized annual journal, current harvest cohorts (not fixed across years); physical goods subunits, not fiat or income; separate local institution stock not spendable by households',goodsScale:goodsScale(world),reconciled:true,cohorts:out.map(c=>({name:c.name,tiles:c.ids.length,opening:c.stages[0].opening,closing:c.stages.at(-1).closing,annual:encode(c.annual),institutionOpening:reserves(before,c),institutionClosing:reserves(after,c),stages:c.stages})),sampleTiles:[...perTile.values()].map(r=>({...r,flows:encode(r.flows)}))}
}
