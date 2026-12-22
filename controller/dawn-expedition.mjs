import {planDawnHumanQuarter} from './dawn-human-budget.mjs'
import {harvestActivities} from './dawn-human-harvest.mjs'
import {guilds} from './dawn-ecology.mjs'
import {validateDawnState} from './dawn-landscape.mjs'
import {huntYield} from '../engine/src/models/dawn-human-harvest.mjs'
import {butcherCarcass,loadMaterials} from '../engine/src/models/dawn-carcass.mjs'
import {tripBudget,returnCargo} from '../engine/src/models/dawn-expedition.mjs'
import {recallKnowledge} from '../engine/src/models/dawn-exploration.mjs'
function distance(a,b){const rad=Math.PI/180,dlat=(b.latitude-a.latitude)*rad,dlon=(b.longitude-a.longitude)*rad;const z=Math.sin(dlat/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.min(1,z)))}
function yieldAt(stock,areaKm2,hours,c,b){const heads=huntYield({stock,areaKm2,hours,...c});const carcass=butcherCarcass({activity:guilds[c.index].id,heads,meatKgPerHead:guilds[c.index].carcassKg});const meat=returnCargo({kg:carcass.meatKg,kcalPerKg:c.kcalPerKg,capacityKg:b.capacityKg,returnDays:b.returnDays});return {heads,...meat,carcass,materials:loadMaterials(carcass.materials,b.capacityKg-meat.loadedKg)}}
export function planExpedition(land,g,{id,targetId,activity='gazelle',people,huntHours,knowledge=g.knowledge??[]}){
 const h=g.humans.find(x=>x.id===id),p=planDawnHumanQuarter(land,g).find(x=>x.id===id)
 if(!h||!p||!Object.hasOwn(harvestActivities,activity)||activity==='forbs')throw Error('invalid expedition')
 const home=land.patches.findIndex(x=>x.id===h.patchId),i=land.patches.findIndex(x=>x.id===targetId)
 if(!land.patches[home].neighbors.includes(i)||i===home)throw Error('not adjacent')
 const record=recallKnowledge(knowledge.find(x=>x.id===id)?.records??[],g.nature.quarter).find(x=>x.patchId===targetId)
 if(!record)throw Error('unknown target')
 const b=tripBudget({distanceKm:distance(land.patches[home],land.patches[i]),people,huntHours})
 const c=harvestActivities[activity],expected=yieldAt(record.animals[c.index],land.patches[i].areaKm2,huntHours,c,b)
 const available=g.foodInventories.find(x=>x.id===id)?.lots.filter(x=>x.kind==='dried').reduce((n,x)=>n+x.kcal,0)??0
 const feasible=people<=p.workers&&b.totalHours<=p.workerHours&&b.totalHours<=people*540&&b.days<=90&&b.rationKg<=b.capacityKg&&available>=b.rationKcal
 return {id,targetId,activity,people,huntHours,...b,confidence:record.confidence,expected,expectedNetKcal:expected.deliveredKcal-b.rationKcal,riskAdjustedNetKcal:expected.deliveredKcal*record.confidence-b.rationKcal,feasible}
}
// Detached transaction: one expedition, remaining hours available for later scheduling.
export function executeExpedition(land,g,options){
 const plan=planExpedition(land,g,options);if(!plan.feasible)throw Error('unfunded expedition')
 const nature=structuredClone(g.nature),foodInventories=structuredClone(g.foodInventories),i=land.patches.findIndex(x=>x.id===plan.targetId),c=harvestActivities[plan.activity]
 const actual=yieldAt(nature.animals[i][c.index],land.patches[i].areaKm2,plan.huntHours,c,plan)
 nature.animals[i][c.index]-=actual.heads
 const lots=foodInventories.find(x=>x.id===plan.id).lots;let debit=plan.rationKcal
 for(const l of lots)if(l.kind==='dried'){const take=Math.min(l.kcal,debit);l.kcal-=take;debit-=take}
 if(debit>1e-7)throw Error('ration debit')
 lots.push({kind:'freshMeat',kcal:actual.deliveredKcal})
 validateDawnState(land,nature)
 return {plan,actual,nature,foodInventories,netKcal:actual.deliveredKcal-plan.rationKcal}
}
