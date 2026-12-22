import {count,nonnegative} from './numeric.mjs'
export function guardProtection(guardHours,exposedHours,{effectiveness=12}={}){
 count(guardHours,'guard hours');count(exposedHours,'exposure');nonnegative(effectiveness,'effectiveness')
 return exposedHours?-Math.expm1(-effectiveness*guardHours/exposedHours):0
}
// Integer labor contributions, proportional to pledged capacity; stable largest remainder.
export function shareGuardHours(hours,pledges){
 count(hours,'hours');const seen=new Set()
 for(const p of pledges){if(typeof p.id!=='string'||seen.has(p.id))throw Error('invalid contributor');seen.add(p.id);count(p.hours,'pledge')}
 const total=pledges.reduce((n,p)=>n+p.hours,0);count(total,'total')
 if(hours>total)throw Error('insufficient pledges')
 const rows=pledges.map(p=>{const exact=total?hours*(p.hours/total):0;return {id:p.id,hours:Math.floor(exact),remainder:exact-Math.floor(exact)}}).sort((a,b)=>b.remainder-a.remainder||(a.id<b.id?-1:a.id>b.id?1:0))
 const left=hours-rows.reduce((n,p)=>n+p.hours,0)
 for(let i=0;i<left;i++)rows[i].hours++
 return rows.map(({id,hours})=>({id,hours}))
}
