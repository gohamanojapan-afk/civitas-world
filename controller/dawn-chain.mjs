import {capitalDefaults} from '../engine/src/models/dawn-capital.mjs'
import {allocateChain,chainValue} from '../engine/src/models/dawn-chain.mjs'
import {equippedActivity,craftAtSite} from './dawn-tools.mjs'
import {processHuntingSite,dispatchSiteCargo} from './dawn-processing.mjs'
import {butcherCarcass} from '../engine/src/models/dawn-carcass.mjs'
import {recipes,useTools} from '../engine/src/models/dawn-tools.mjs'
import {returnCargo} from '../engine/src/models/dawn-expedition.mjs'
import {foodDefaults} from '../engine/src/models/dawn-food.mjs'
import {harvestActivities} from './dawn-human-harvest.mjs'
import {guilds} from './dawn-ecology.mjs'
const sum=o=>Object.values(o??{}).reduce((a,b)=>a+b,0)
const mass=i=>(i.freshKg??0)+(i.dryKg??0)+sum(i.materials)
const toolMass=t=>Object.entries(t??{}).reduce((n,[k,v])=>n+v.length*sum(recipes[k].materials),0)
export function settleChain({site,stock,areaKm2,workers,hoursPerWorker,allocations,specialists,build=false,investment,maintain=true,requests=[],distanceKm=24,opportunityKcalPerHour=100,woodKcalPerKg=100}){
 const budget=allocateChain({workers,hoursPerWorker,allocations,specialists})
 if(!Number.isFinite(distanceKm)||distanceKm<=0)throw Error('invalid distance')
 const c=harvestActivities.gazelle,openingMass=mass(site.inventory)+toolMass(site.tools)+(site.capital??(site.facility?1:0))*capitalDefaults.buildWoodKg,openingEnergy=(site.inventory.freshKcal??0)+(site.inventory.dryKcal??0)
 const n=k=>specialists?specialists[k]:workers
 const hunt=equippedActivity({tools:site.tools,id:'bow',hours:allocations.hunt,workers:n('hunt'),stock,areaKm2,hunt:c})
 const carcass=butcherCarcass({activity:'gazelle',heads:hunt.yieldAmount,meatKgPerHead:guilds[c.index].carcassKg})
 const p=processHuntingSite({site:{...site,tools:hunt.tools},rows:[{carcass,kcal:carcass.meatKg*c.kcalPerKg}],hours:allocations.process,days:0,build,investment,maintain})
 const craft=craftAtSite({site:p.site,hours:allocations.craft,requests})
 const tripHours=2*Math.ceil(distanceKm/4),trips=Math.floor(allocations.transport/tripHours),transportHours=trips*tripHours
 const bag=useTools({tools:craft.site.tools,id:'bag',hours:transportHours,workers:n('transport')})
 const capacity=trips*25*bag.multiplier,dispatch=dispatchSiteCargo({...craft.site,tools:bag.tools},capacity)
 const i=craft.site.inventory,loaded=dispatch.cargo.delivered,days=Math.ceil(tripHours/12)
 const dry=returnCargo({kg:loaded.dry,kcalPerKg:i.dryKg?i.dryKcal/i.dryKg:0,capacityKg:loaded.dry,returnDays:days,spoilage:foodDefaults.dried})
 const fresh=returnCargo({kg:loaded.fresh,kcalPerKg:i.freshKg?i.freshKcal/i.freshKg:0,capacityKg:loaded.fresh,returnDays:days})
 const materials={...loaded};delete materials.dry;delete materials.fresh
 const deliveredKcal=dry.deliveredKcal+fresh.deliveredKcal,deliveredKg=dry.deliveredKg+fresh.deliveredKg+sum(materials)
 const usedHours=allocations.hunt+p.usedHours+allocations.craft-craft.remainingHours+transportHours
 const brokenKg=hunt.broken*sum(recipes.bow.materials)+bag.broken*sum(recipes.bag.materials)
 const residual=openingMass+carcass.wholeKg-mass(dispatch.site.inventory)-toolMass(dispatch.site.tools)-carcass.wasteKg-p.capitalReceipt.maintenanceWood-p.capitalReceipt.retiredWood-p.capital*capitalDefaults.buildWoodKg-p.waterLossKg-p.spoiledKg-brokenKg-deliveredKg-dry.spoiledKg-fresh.spoiledKg
 const closingEnergy=dispatch.site.inventory.freshKcal+dispatch.site.inventory.dryKcal
 const energyResidual=openingEnergy+carcass.meatKg*c.kcalPerKg-closingEnergy-p.processingLossKcal-p.spoiledKcal-dispatch.deliveredKcal
 if(Math.abs(residual)>1e-7*Math.max(1,openingMass+carcass.wholeKg)||Math.abs(energyResidual)>1e-7*Math.max(1,openingEnergy+carcass.meatKg*c.kcalPerKg)||usedHours>budget.total)throw Error('chain conservation')
 // Transport rations are an economic charge, not a debit from a home inventory in this detached experiment.
 const rationKcal=trips*Math.ceil(tripHours/6)*2200
 return {site:dispatch.site,stock:stock-carcass.heads,heads:carcass.heads,usedHours,budget,processedKg:p.processedKg,built:p.built,capital:p.capital,capitalReceipt:p.capitalReceipt,rate:p.rate,woodUsed:p.woodUsed,crafted:craft.receipts,broken:hunt.broken+bag.broken,capacity,deliveredKg,deliveredKcal,rationKcal,materials,residual,energyResidual,netKcal:chainValue({deliveredKcal,rationKcal,usedHours,woodUsed:p.woodUsed,opportunityKcalPerHour,woodKcalPerKg})}
}
