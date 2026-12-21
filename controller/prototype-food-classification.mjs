// Phase 1: six disjoint kcal buckets, orthogonal preservation and quality.
// Aggregate SM04 ledger remains authoritative. This subledger follows the
// actual committed operation sequence, never independently creates calories.
// Existing untyped harvest and migration are B-standard; later phases must
// introduce typed production, pricing, recipe and storage decisions.
import {count} from '../engine/src/models/numeric.mjs'
export const foodClasses=Object.freeze(['A-standard','A-premium','B-standard','B-premium','C-standard','C-premium'])
const B=2,empty=()=>Array(foodClasses.length).fill(0)
const total=v=>count(v.reduce((a,b)=>a+b,0),'classified stock total')
const pools=['food','inTransit']
function decodeRows(rows,aggregate){
 if(!Array.isArray(rows))throw new RangeError('classified food rows required')
 const m=new Map()
 for(const r of rows){
  if(!r||typeof r.id!=='string'||m.has(r.id)||!aggregate.has(r.id)||!Array.isArray(r.kcal)||r.kcal.length!==foodClasses.length)throw new RangeError('invalid classified food row')
  const v=Array.from(r.kcal,x=>count(x,'classified kcal'))
  if(!total(v)||total(v)!==aggregate.get(r.id))throw new RangeError('classified food total mismatch')
  m.set(r.id,v)
 }
 for(const [id,n] of aggregate)if(n&&!m.has(id))throw new RangeError('missing classified food stock')
 return m
}
function maps(world,ledger){
 const c=world.prototypeFoodClassification
 if(!c||c.version!==1)throw new RangeError('unsupported food classification')
 return Object.fromEntries(pools.map(k=>[k,decodeRows(c[k],ledger[k])]))
}
function encodeRows(m){return [...m].filter(([,v])=>total(v)>0).map(([id,kcal])=>({id,kcal:[...kcal]}))}
export function initializeFoodClassification(world,ledger){
 if(world.prototypeFoodClassification!==undefined)throw new RangeError('food classification already initialized')
 world.prototypeFoodClassification={version:1,...Object.fromEntries(pools.map(k=>[k,[...ledger[k]].filter(([,n])=>n>0).map(([id,n])=>{const kcal=empty();kcal[B]=count(n,'legacy food');return {id,kcal}})]))}
 validateFoodClassification(world,ledger)
}
export function validateFoodClassification(world,ledger,policy){
 const enabled=world.prototypeFoodClassification!==undefined
 if(policy!==undefined&&(!['legacy','graded','climate'].includes(policy)||enabled!==(policy!=='legacy')))throw new RangeError('scenario food classification mismatch')
 if(enabled)maps(world,ledger)
}
export function foodClassificationTotals(world){
 const c=world.prototypeFoodClassification
 if(!c)return null
 return Object.fromEntries(pools.map(k=>[k,c[k].reduce((s,r)=>s.map((v,i)=>v+BigInt(r.kcal[i])),empty().map(BigInt))]))
}
export function createFoodLotTracker(world,before){
 const m=maps(world,before)
 // Untyped legacy dispatch/consumption/discard uses shortest-preservation
 // class first, ordinary before premium. This is a bookkeeping convention,
 // not a new behavioral or spoilage model. Exact lots are moved, not relabeled.
 function remove(pool,id,amount,explicit){
  count(amount,'classified withdrawal')
  if(!amount)return empty()
  const v=m[pool].get(id),out=empty()
  if(!v||total(v)<amount)throw new RangeError('classified food insufficient')
  if(explicit!==undefined){
   if(!Array.isArray(explicit)||explicit.length!==v.length||total(explicit)!==amount)throw new RangeError('classified explicit total mismatch')
   for(let i=0;i<v.length;i++){out[i]=count(explicit[i],'explicit lot');if(out[i]>v[i])throw new RangeError('classified explicit stock insufficient');v[i]-=out[i]}
   if(!total(v))m[pool].delete(id)
   return out
  }
  let left=amount
  for(let i=0;i<v.length&&left;i++){out[i]=Math.min(left,v[i]);v[i]-=out[i];left-=out[i]}
  if(!total(v))m[pool].delete(id)
  return out
 }
 function add(pool,id,lot){
  if(!total(lot))return
  const v=m[pool].get(id)??empty()
  for(let i=0;i<v.length;i++)v[i]=count(v[i]+lot[i],'classified receipt')
  total(v);m[pool].set(id,v)
 }
 function applyOperations(operations){for(const op of operations){
  switch(op.kind){
   case 'recordHarvest':{const v=op.foodLots===undefined?empty():Array.from(op.foodLots,x=>count(x,'harvest lot'));if(op.foodLots===undefined)v[B]=count(op.amount,'untyped harvest');if(v.length!==foodClasses.length||total(v)!==op.amount)throw new RangeError('classified harvest mismatch');add('food',op.source,v);break}
   case 'dispatchFood':add('inTransit',op.to,remove('food',op.from,op.amount,op.foodLots));break
   case 'deliverFood':add('food',op.to,remove('inTransit',op.from,op.amount,op.foodLots));break
   case 'consumeFood':case 'discardFood':remove('food',op.source,op.amount,op.foodLots);break
   case 'loseFoodInTransit':remove('inTransit',op.source,op.amount,op.foodLots);break
  }
 }
 }
 function snapshot(after){
  const next={version:1,...Object.fromEntries(pools.map(k=>[k,encodeRows(m[k])]))}
  if(after)validateFoodClassification({prototypeFoodClassification:next},after)
  return next
 }
 return {applyOperations,snapshot,lots:(pool,id)=>[...(m[pool].get(id)??empty())]}
}
export function advanceFoodClassification(world,before,operations,after){
 if(world.prototypeFoodClassification===undefined)return undefined
 const tracker=createFoodLotTracker(world,before)
 tracker.applyOperations(operations)
 return tracker.snapshot(after)
}
