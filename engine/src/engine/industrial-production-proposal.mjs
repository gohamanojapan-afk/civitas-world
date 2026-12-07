import {ConservationLedger} from './conservation.mjs'
import {count,nonnegative} from '../models/numeric.mjs'
import {constrainedIndustrialOutput,industrialInventoryAfter} from '../models/sm05.mjs'
function terms(entries,name){
 if(!Array.isArray(entries)||!entries.length)throw new RangeError(name+' must contain terms')
 const seen=new Set()
 return entries.map(({id,perBatch})=>{
 if(typeof id!=='string'||!id||seen.has(id))throw new RangeError('invalid or duplicate commodity')
 seen.add(id);if(count(perBatch,name)===0)throw new RangeError('zero recipe coefficient')
 return {id,perBatch}
 })
}
// Caller supplies eligible recipes in authorized allocation order and all limits in batches.
// Integer batch accounting; input and output commodity units are external contracts.
export function industrialProductionProposal(snapshot,recipes){
 if(!Array.isArray(recipes)||!recipes.length||!(snapshot.industrialInventory instanceof Map))throw new RangeError('industrial inventory and recipes required')
 const preview=new ConservationLedger(snapshot),stocks=new Map(snapshot.industrialInventory),operations=[],results=[],ids=new Set()
 for(const recipe of recipes){
 if(typeof recipe.id!=='string'||!recipe.id||ids.has(recipe.id))throw new RangeError('invalid or duplicate recipe')
 ids.add(recipe.id)
 const inputs=terms(recipe.inputs,'input'),outputs=terms(recipe.outputs,'output')
 for(const {id} of [...inputs,...outputs])if(!stocks.has(id))throw new RangeError('unknown commodity')
 const limits=[recipe.potential,recipe.facility,recipe.laborLimit,recipe.transportLimit,recipe.fundingLimit].map(v=>nonnegative(v,'batch limit'))
 const feasible=constrainedIndustrialOutput(limits[0],Math.min(...limits.slice(1)),inputs.map(({id,perBatch})=>({available:stocks.get(id),perUnit:perBatch})))
 const batches=count(Math.floor(feasible),'batches')
 const consume=inputs.map(({id,perBatch})=>({kind:'industrialStockFlow',source:id,produced:0,consumed:count(batches*perBatch,'input'),discarded:0}))
 const produce=outputs.map(({id,perBatch})=>({kind:'industrialStockFlow',source:id,produced:count(batches*perBatch,'output'),consumed:0,discarded:0}))
 const ops=[...consume,...produce]
 for(const op of ops)stocks.set(op.source,industrialInventoryAfter(stocks.get(op.source),op.produced,0,op.consumed,0,op.discarded));operations.push(...ops);results.push({id:recipe.id,batches})
 }
 if(operations.length)preview.commit('production-preview',operations)
 return {operations,results,next:preview.snapshot()}
}
