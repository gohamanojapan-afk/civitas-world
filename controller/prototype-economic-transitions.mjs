// SM05: persistent productive activity and markets derived from realized flows.
// Does not create firms, financial assets, money, or additional stock.
// Called only after the existing annual ledger has accepted all operations.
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
