import {count,nonnegative} from './numeric.mjs'
import {settleCapital,capitalDefaults} from './dawn-capital.mjs'
import {foodDefaults} from './dawn-food.mjs'
export const processingDefaults=Object.freeze({manualKgPerHour:1,facilityKgPerHour:4,buildHours:120,buildWoodKg:80,maintenanceHours:12,maintenanceWoodKg:4,dryMassRetention:.35})
const kinds=['hide','bone','horn','tendon','fat','wood']
export function settleProcessing({opening={},arrivals=[],facility=false,capital=facility?1:0,build=false,investment=build?Math.max(0,1-capital):0,maintain=true,hours,days=1}){
 count(hours,'hours');count(days,'days')
 const p=processingDefaults,materials=Object.fromEntries(kinds.map(k=>[k,nonnegative(opening.materials?.[k]??0,k)]))
 let freshKg=nonnegative(opening.freshKg??0,'fresh kg'),freshKcal=nonnegative(opening.freshKcal??0,'fresh kcal'),dryKg=nonnegative(opening.dryKg??0,'dry kg'),dryKcal=nonnegative(opening.dryKcal??0,'dry kcal')
 for(const a of arrivals){freshKg+=nonnegative(a.meatKg,'meat');freshKcal+=nonnegative(a.meatKcal,'energy');for(const k of kinds)materials[k]+=nonnegative(a.materials?.[k]??0,k)}
 if((freshKg===0)!==(freshKcal===0)||(dryKg===0)!==(dryKcal===0))throw Error('invalid food mass/energy')
 const inputKg=freshKg+dryKg+Object.values(materials).reduce((a,b)=>a+b,0),inputKcal=freshKcal+dryKcal
 const cap=settleCapital({capital,investment:build&&investment===Math.max(0,1-capital)&&(hours<p.buildHours||materials.wood<p.buildWoodKg)?0:investment,hours,wood:materials.wood,maintain})
 let remaining=Math.max(0,hours-cap.usedHours),woodUsed=cap.woodUsed,built=cap.added>0,active=cap.maintained>0
 materials.wood=Math.max(0,materials.wood-woodUsed);facility=cap.capital>0
 const rate=p.manualKgPerHour+(p.facilityKgPerHour-p.manualKgPerHour)*cap.maintained,processedKg=Math.min(freshKg,remaining*rate),processingHours=Math.min(remaining,Math.ceil(processedKg/rate)),processedKcal=freshKg?freshKcal*processedKg/freshKg:0
 remaining-=processingHours;freshKg-=processedKg;freshKcal-=processedKcal
 dryKg+=processedKg*p.dryMassRetention;dryKcal+=processedKcal*foodDefaults.dryingRetention
 const waterLossKg=processedKg*(1-p.dryMassRetention),processingLossKcal=processedKcal*(1-foodDefaults.dryingRetention)
 const freshFactor=(1-foodDefaults.freshMeat)**days,dryFactor=(1-foodDefaults.dried)**days
 const spoiledKg=freshKg*(1-freshFactor)+dryKg*(1-dryFactor),spoiledKcal=freshKcal*(1-freshFactor)+dryKcal*(1-dryFactor)
 freshKg*=freshFactor;freshKcal*=freshFactor;dryKg*=dryFactor;dryKcal*=dryFactor
 const closing={freshKg,freshKcal,dryKg,dryKcal,materials},massResidual=inputKg-freshKg-dryKg-Object.values(materials).reduce((a,b)=>a+b,0)-woodUsed-waterLossKg-spoiledKg,energyResidual=inputKcal-freshKcal-dryKcal-processingLossKcal-spoiledKcal
 if(Math.abs(massResidual)>1e-8*Math.max(1,inputKg)||Math.abs(energyResidual)>1e-8*Math.max(1,inputKcal))throw Error('processing conservation')
 return {closing,facility,capital:cap.capital,capitalReceipt:cap,rate,built,active,woodUsed,processedKg,processingHours,usedHours:hours-remaining,remainingHours:remaining,waterLossKg,processingLossKcal,spoiledKg,spoiledKcal,massResidual,energyResidual}
}
