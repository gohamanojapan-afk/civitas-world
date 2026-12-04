import {fraction,finite,nonnegative} from './numeric.mjs'
import {weightedMean} from './sm01.mjs'
// Candidate preference utility: signed externally supplied effects.
export function foodPreferenceShares(utilities){
 if(!Array.isArray(utilities)||!utilities.length)throw new RangeError('empty foods')
 const m=Math.max(...utilities.map(v=>finite(v,'utility')))
 const w=utilities.map(v=>Math.exp(v-m)),s=w.reduce((a,b)=>a+b,0)
 return w.map(v=>v/s)
}
export function dietSharesAfter(current,target,rate,years){
 if(!current.length||current.length!==target.length)throw new RangeError('diet dimensions')
 for(const a of [current,target]){a.forEach(v=>fraction(v,'share'));if(Math.abs(a.reduce((s,v)=>s+v,0)-1)>1e-12)throw new RangeError('shares must sum to one')}
 nonnegative(rate,'rate');nonnegative(years,'years')
 const p=-Math.expm1(-rate*years)
 return current.map((v,i)=>v+(target[i]-v)*p)
}
// Exact integer minor units; caller supplies agreed shares in integer weights.
export function distributeFarmSurplus(total,weights){
 if(typeof total!=='bigint'||total<0n||weights.length!==4||weights.some(w=>typeof w!=='bigint'||w<0n))throw new RangeError('invalid distribution')
 const s=weights.reduce((a,b)=>a+b,0n);if(s===0n)throw new RangeError('zero weights')
 const q=weights.map(w=>total*w/s),rem=weights.map((w,i)=>({i,r:total*w%s})).sort((a,b)=>a.r>b.r?-1:a.r<b.r?1:a.i-b.i)
 let left=total-q.reduce((a,b)=>a+b,0n);for(let i=0;left>0n;i++,left--)q[rem[i].i]++
 return {cultivators:q[0],owners:q[1],government:q[2],reinvestment:q[3]}
}
export function foodGrievance(burden,deficit,inequality,trust,weights){
 return weightedMean([burden,deficit,inequality,1-fraction(trust,'trust')].map(v=>fraction(v,'axis')),weights)
}
