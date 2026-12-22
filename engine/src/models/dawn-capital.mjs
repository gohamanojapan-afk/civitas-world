import {nonnegative} from './numeric.mjs'
export const capitalDefaults=Object.freeze({buildHours:120,buildWoodKg:80,maintenanceHours:12,maintenanceWoodKg:4,decay:.05})
// Capital is measured in reference facility equivalents; no integer restriction.
export function settleCapital({capital=0,investment=0,hours,wood,maintain=true,parameters=capitalDefaults}){
 for(const [k,v] of Object.entries({capital,investment,hours,wood}))nonnegative(v,k)
 const p=parameters;for(const k of ['buildHours','buildWoodKg','maintenanceHours','maintenanceWoodKg','decay'])nonnegative(p[k],k)
 if(!p.buildHours||!p.buildWoodKg||p.decay>1)throw Error('invalid capital parameters')
 const added=Math.min(investment,hours/p.buildHours,wood/p.buildWoodKg)
 const constructionHours=added*p.buildHours,constructionWood=added*p.buildWoodKg
 const installed=capital+added
 const maintained=maintain?Math.min(installed,p.maintenanceHours?(hours-constructionHours)/p.maintenanceHours:installed,p.maintenanceWoodKg?(wood-constructionWood)/p.maintenanceWoodKg:installed):0
 const maintenanceHours=maintained*p.maintenanceHours,maintenanceWood=maintained*p.maintenanceWoodKg
 const lost=(installed-maintained)*p.decay
 return {capital:installed-lost,added,maintained,lost,constructionHours,constructionWood,maintenanceHours,maintenanceWood,usedHours:constructionHours+maintenanceHours,woodUsed:constructionWood+maintenanceWood,retiredWood:lost*p.buildWoodKg}
}
