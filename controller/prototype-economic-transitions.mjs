// SM05: persistent productive activity and markets derived from realized flows.
// Does not create firms, financial assets, money, or additional stock.
// Called only after the existing annual ledger has accepted all operations.
import {goodsCurrencyUnit} from './prototype-goods-units.mjs'
import {evaluateIndustrialTransition} from '../codex/src/industrial-transition-laws.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const uid=(...parts)=>JSON.stringify(parts)
function record(w,tile,kind,subject,law,extra={}){
 const regionIds=tile?.regionId?[tile.regionId]:[]
 w.annualChronicle.push({...describeHistoricalEvent({eventId:uid(kind,subject,w.year),start:w.year,end:w.year,fields:['economy'],regionIds,affectedRegionIds:regionIds,subjectIds:[subject,...(tile?[tile.id]:[])]}),kind,assessmentLawId:law.lawId,...extra})
}
function transition(w,industryId,tileId,mode){
 const law=evaluateIndustrialTransition({regionId:tileId,industryId,technologyRef:'tool',capacityRef:industryId,demandRef:industryId,assessmentRef:uid(industryId,w.year),mode,conditionsMet:true,conditions:[{id:'realized-physical-flow',met:true}],hazardPerYear:0})
 if(!law.eligible||!law.effects.includes('propose-industrial-transition'))throw Error('industrial effect mismatch')
 return law
}
export function applyPrototypeEconomicTransitions(w,recipes,results,exchanges){
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),deposits=new Map((w.mineralDeposits??[]).map(d=>[d.inventoryId??'ore-stock',d]))
 const rows=w.entities.industries??=[],byRecipe=new Map(rows.map(r=>[r.recipeId,r])),actual=new Map(results.map(r=>[r.id,r.batches]))
 for(const recipe of recipes){
  const source=recipe.inputs.length===1?recipe.inputs[0].id:null
  const d=source?(deposits.get(source)??(source.startsWith('wood:')?{tileId:source.slice(5)}:null)):null
  if(!d||!tiles.has(d.tileId)||!actual.has(recipe.id))continue
  const batches=actual.get(recipe.id)
  if(!Number.isSafeInteger(batches)||batches<0)throw RangeError('realized industry output')
  let r=byRecipe.get(recipe.id)
  if(!r&&batches>0){
   r={id:uid('industry',recipe.id),recipeId:recipe.id,tileId:d.tileId,formedYear:w.year,status:'active',annualBatches:batches,totalBatches:0}
   rows.push(r);byRecipe.set(recipe.id,r)
   record(w,tiles.get(d.tileId),'industry-formed',r.id,transition(w,r.id,r.tileId,'new-industry'),{batches})
  }
 }
 for(const r of rows){
  const batches=actual.get(r.recipeId)??0,prior=r.status
  if(!Number.isSafeInteger(batches)||batches<0||!Number.isSafeInteger(r.totalBatches+batches))throw RangeError('industry output')
  r.annualBatches=batches;r.totalBatches+=batches;r.status=batches>0?'active':'dormant'
  if(prior!==r.status)record(w,tiles.get(r.tileId),batches>0?'industry-recovered':'industry-dormant',r.id,transition(w,r.id,r.tileId,batches>0?'recovery':'decline'),{batches})
 }
 if(rows.length)w.entities.industries=rows
 const markets=w.entities.markets??=[],byId=new Map(markets.map(m=>[m.id,m])),seen=new Set()
 for(const x of exchanges){
  if(!tiles.has(x.donor)||!tiles.has(x.recipient)||x.donor===x.recipient||!Number.isSafeInteger(x.food)||x.food<=0||!Number.isSafeInteger(x.goods)||x.goods<=0)throw RangeError('market exchange')
  const tileIds=[x.donor,x.recipient].sort(),id=uid('barter-market',...tileIds)
  let m=byId.get(id)
  if(!m){
   m={id,tileIds,formedYear:w.year,lastExchangeYear:w.year,status:'active',foodVolume:0,goodsVolume:0,annualFood:0,annualGoods:0}
   markets.push(m);byId.set(id,m);record(w,tiles.get(tileIds[0]),'market-formed',id,transition(w,id,tileIds[0],'market-formation'),{tileIds})
  }
  if(!seen.has(id)){m.annualFood=0;m.annualGoods=0;seen.add(id)}
  m.lastExchangeYear=w.year;m.status='active';m.foodVolume+=x.food;m.goodsVolume+=x.goods;m.annualFood+=x.food;m.annualGoods+=x.goods
  if(![m.foodVolume,m.goodsVolume,m.annualFood,m.annualGoods].every(Number.isSafeInteger))throw RangeError('market volume')
 }
 for(const m of markets)if(!seen.has(m.id)){m.annualFood=0;m.annualGoods=0;m.status='dormant'}
 if(markets.length)w.entities.markets=markets
}

// SM06: provisional commodity-money convention, based on observable receipt
// and onward spending of the existing fungible goods stock. No new asset,
// deposit, bank, fiat balance or physical inventory is created.
// This stage recognizes a medium of exchange only; it does not create prices.
import {assessMoneyFormation} from '../codex/src/finance-laws.mjs'
import {selectRuntimeProposal} from '../codex/src/contract.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
export function applyPrototypeCommodityMoney(w,exchanges,enabled){
 if(!enabled)return
 const tiles=new Map(w.tiles.map(t=>[t.id,t])),received=new Map(),spent=new Map()
 const add=(m,id,other)=>{if(!m.has(id))m.set(id,new Set());m.get(id).add(other)}
 for(const x of exchanges){
  if(!tiles.has(x.donor)||!tiles.has(x.recipient)||x.donor===x.recipient||!Number.isSafeInteger(x.goods)||x.goods<=0||!Number.isSafeInteger(x.food)||x.food<=0)throw RangeError('money exchange evidence')
  add(received,x.donor,x.recipient);add(spent,x.recipient,x.donor)
 }
 // Early economies may circulate goods over several years, not just
 // within one annual tick. Record actual directions, with a five-year
 // provisional window; never manufacture a partner or transfer.
 if(w.prototypeCommunityTrade===true){
  const history=new Map((w.commodityCirculation??[]).filter(x=>x.year>w.year-5).map(x=>[uid(x.tileId,x.partnerId,x.direction),x]))
  for(const x of exchanges)for(const [tileId,partnerId,direction] of [[x.donor,x.recipient,'receive'],[x.recipient,x.donor,'spend']]){
   const key=uid(tileId,partnerId,direction),prior=history.get(key)
   const food=x.food+(prior?.year===w.year?(prior.food??0):0)
   if(!Number.isSafeInteger(food))throw RangeError('circulation food volume')
   history.set(key,{tileId,partnerId,direction,year:w.year,food})
  }
  w.commodityCirculation=[...history.values()]
  const touched=new Set([...received.keys(),...spent.keys()])
  for(const row of history.values())if(touched.has(row.tileId))add(row.direction==='receive'?received:spent,row.tileId,row.partnerId)
 }
 const rows=w.entities.currencies??=[],byTile=new Map(rows.filter(r=>r.kind==='commodity-goods').map(r=>[r.originTileId,r]))
 for(const [id,from] of received){
  const to=spent.get(id);if(!to||![...from].some(a=>[...to].some(b=>a!==b)))continue
  const tile=tiles.get(id),p=tile.annualSocial;if(!p)continue
  let currency=byTile.get(id)
  if(currency){currency.lastCirculationYear=w.year;continue}
  const candidateCurrencyId=uid('commodity-currency',id,w.year)
  const trust=p.currencyTrust,utility=(trust+p.government.institutionTrust+p.social[0])/3
  // Existing annual event scale reused provisionally; eligibility is explicit.
  const law=assessMoneyFormation({candidateCurrencyId,assessmentRef:uid('commodity-circulation',id,w.year),coefficientRef:'prototype-commodity-money-v1',base:.03,utility,sensitivity:1,threshold:.5,trade:1,barterInefficiency:1,trust,fiscalDemand:0,storeOfValue:1,settlementTechnology:p.social[0],conditions:[{id:'observed-onward-commodity-circulation',met:true}]})
  if(!selectRuntimeProposal({candidates:[{kind:'money',law,effect:'propose-money-formation'}],years:1,uniform:draw(w.seed,w.year,id,'commodity-money')}).selected)continue
  currency={id:candidateCurrencyId,originTileId:id,kind:'commodity-goods',unit:goodsCurrencyUnit(w),formedYear:w.year,lastCirculationYear:w.year,status:'active',createsNewStock:false}
  rows.push(currency);byTile.set(id,currency)
  record(w,tile,'commodity-money-formed',currency.id,law,{physicalStockCreated:0})
 }
 if(rows.length)w.entities.currencies=rows
}

// Both parties must have a prior compatible commodity convention. The
// verified barter goods transfer is the settlement itself, not a second
// payment. Store an observed exchange ratio, not a modeled market price.
export function applyPrototypeCommoditySettlement(w,exchanges,enabled){
 const markets=w.entities.markets??[]
 for(const m of markets)if(m.commoditySettlement!==undefined)m.commoditySettlement=null
 if(!enabled)return
 const currencies=new Map((w.entities.currencies??[]).filter(c=>c.kind==='commodity-goods'&&c.unit===goodsCurrencyUnit(w)&&c.status==='active'&&c.formedYear<w.year).map(c=>[c.originTileId,c]))
 const byId=new Map(markets.map(m=>[m.id,m]))
 for(const x of exchanges){
  const a=currencies.get(x.donor),b=currencies.get(x.recipient)
  if(!a||!b)continue
  const m=byId.get(uid('barter-market',...[x.donor,x.recipient].sort()))
  if(!m||m.lastExchangeYear!==w.year||!Number.isSafeInteger(x.goods)||x.goods<=0||!Number.isSafeInteger(x.food)||x.food<=0)throw RangeError('unverified commodity settlement')
  const s=m.commoditySettlement??={year:w.year,unit:goodsCurrencyUnit(w),currencyIds:[a.id,b.id].sort(),goods:0,food:0}
  s.goods+=x.goods;s.food+=x.food
  if(!Number.isSafeInteger(s.goods)||!Number.isSafeInteger(s.food)||s.goods>m.annualGoods||s.food>m.annualFood)throw RangeError('commodity settlement exceeds verified exchange')
 }
}
