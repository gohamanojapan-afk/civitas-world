import {settleProcessing} from '../engine/src/models/dawn-processing.mjs'
import {loadMaterials} from '../engine/src/models/dawn-carcass.mjs'
// A detached site transaction. Caller supplies an exclusive labor allocation and debited harvest receipts.
export function processHuntingSite({site,rows=[],hours,days,build=false,investment,maintain=true}){
 const arrivals=rows.filter(r=>r.carcass).map(r=>({meatKg:r.carcass.meatKg,meatKcal:r.kcal,materials:r.carcass.materials}))
 const result=settleProcessing({opening:site.inventory,facility:site.facility,capital:site.capital,investment,arrivals,hours,days,build,maintain})
 return {...result,site:{...site,facility:result.facility,capital:result.capital,inventory:result.closing}}
}
// Dried meat first, then fresh meat, then materials. Debit the site stock on dispatch.
export function dispatchSiteCargo(site,capacityKg){
 const i=structuredClone(site.inventory),cargo=loadMaterials({dry:i.dryKg,fresh:i.freshKg,...i.materials},capacityKg)
 const deliveredKcal=(i.dryKg?i.dryKcal*cargo.delivered.dry/i.dryKg:0)+(i.freshKg?i.freshKcal*cargo.delivered.fresh/i.freshKg:0)
 for(const k of ['dry','fresh']){const kg=i[k+'Kg'];i[k+'Kcal']=kg?i[k+'Kcal']*cargo.left[k]/kg:0;i[k+'Kg']=cargo.left[k]}
 for(const k of Object.keys(i.materials))i.materials[k]=cargo.left[k]
 return {site:{...site,inventory:i},cargo,deliveredKcal}
}
