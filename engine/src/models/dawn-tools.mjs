import {count,nonnegative} from './numeric.mjs'
export const recipes=Object.freeze({
 hook:Object.freeze({materials:{bone:.1},hours:2,life:120,bonus:.5}),
 bow:Object.freeze({materials:{wood:1,horn:.2,tendon:.1},hours:12,life:240,bonus:.6}),
 bag:Object.freeze({materials:{hide:2,tendon:.1},hours:8,life:180,bonus:.4}),
 boneTool:Object.freeze({materials:{bone:.5,horn:.1},hours:4,life:160,bonus:.3})
})
export function craftTools({materials={},tools={},hours,requests=[]}){
 count(hours,'hours');const stock=structuredClone(materials),inventory=structuredClone(tools);for(const v of Object.values(stock))nonnegative(v,'material')
 for(const [k,lots] of Object.entries(inventory)){if(!Object.hasOwn(recipes,k))throw Error('unknown tool');for(const life of lots){nonnegative(life,'life');if(life<=0||life>recipes[k].life)throw Error('invalid tool life')}}
 let remaining=hours;const receipts=[]
 for(const {id,quantity} of requests){if(!Object.hasOwn(recipes,id))throw Error('unknown recipe');count(quantity,'quantity');const r=recipes[id];let made=Math.min(quantity,Math.floor(remaining/r.hours));for(const [k,v] of Object.entries(r.materials))made=Math.min(made,Math.floor((stock[k]??0)/v+1e-10))
 const used={};for(const [k,v] of Object.entries(r.materials)){used[k]=made*v;stock[k]=Math.max(0,(stock[k]??0)-used[k])}
 remaining-=made*r.hours;inventory[id]??=[];for(let i=0;i<made;i++)inventory[id].push(r.life);receipts.push({id,made,used,hours:made*r.hours})}
 return {materials:stock,tools:inventory,remainingHours:remaining,receipts}
}
export function useTools({tools={},id,hours,workers}){
 count(hours,'hours');count(workers,'workers');if(!Object.hasOwn(recipes,id)||(!workers&&hours))throw Error('invalid tool use')
 const inventory=structuredClone(tools),r=recipes[id],lots=inventory[id]??[];for(const life of lots){nonnegative(life,'life');if(life<=0||life>r.life)throw Error('invalid life')}
 // Each worker can use at most one tool at a time; rotate replacements within the activity.
 const covered=Math.min(hours,lots.reduce((n,v)=>n+v,0),lots.length*hours/Math.max(1,workers))
 let debit=covered;const closing=[];for(const life of lots){const take=Math.min(life,debit);debit-=take;if(life>take)closing.push(life-take)}
 inventory[id]=closing;return {tools:inventory,coveredHours:covered,effectiveHours:hours+covered*r.bonus,broken:lots.length-closing.length,replacementDemand:lots.length-closing.length,multiplier:hours?1+covered*r.bonus/hours:1}
}
