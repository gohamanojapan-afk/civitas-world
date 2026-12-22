import {count,nonnegative} from './numeric.mjs'
// Whole-body mass is a provisional extension of existing edible carcass mass.
export const byproductPerHead=Object.freeze({
 hare:Object.freeze({hide:.3,bone:.25,horn:0,tendon:.03,fat:.07,waste:.85}),
 gazelle:Object.freeze({hide:3,bone:4,horn:.6,tendon:.4,fat:1,waste:6}),
 'wild-bovid':Object.freeze({hide:20,bone:30,horn:4,tendon:3,fat:8,waste:35})
})
export function butcherCarcass({activity,heads,meatKgPerHead}){
 count(heads,'heads');nonnegative(meatKgPerHead,'meat per head')
 if(!Object.hasOwn(byproductPerHead,activity))throw Error('unknown animal')
 const parts=Object.fromEntries(Object.entries(byproductPerHead[activity]).map(([k,v])=>[k,v*heads]))
 const meatKg=heads*meatKgPerHead,wholeKg=meatKg+Object.values(parts).reduce((n,v)=>n+v,0)
 return {heads,wholeKg,meatKg,materials:{hide:parts.hide,bone:parts.bone,horn:parts.horn,tendon:parts.tendon,fat:parts.fat},wasteKg:parts.waste}
}
// Explicit cargo priority; no free transport of byproducts.
export function loadMaterials(materials,capacityKg){
 nonnegative(capacityKg,'capacity');let remaining=capacityKg;const delivered={},left={}
 for(const [k,v] of Object.entries(materials)){nonnegative(v,k);delivered[k]=Math.min(v,remaining);left[k]=v-delivered[k];remaining-=delivered[k]}
 return {delivered,left,remaining}
}
