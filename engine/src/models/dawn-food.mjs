import {nonnegative,fraction,count} from './numeric.mjs'
// Energy ledger, not a nutrition model. Daily equal arrivals are a provisional timing assumption.
export const foodDefaults=Object.freeze({freshMeat:.25,freshFish:.35,freshPlant:.15,dried:.005,dryingRetention:.8,dryingKcalPerHour:2000})
export function settleFoodQuarter({opening=[],harvest=[],requiredKcal,days=90,dryingHours=0,parameters=foodDefaults}){
 nonnegative(requiredKcal,'need');count(days,'days');count(dryingHours,'drying hours');if(!days)throw Error('zero days')
 const kinds=['freshMeat','freshFish','freshPlant','dried'],stock=Object.fromEntries(kinds.map(k=>[k,0])),arrival={...stock}
 for(const k of kinds)fraction(parameters[k],k)
 const retention=fraction(parameters.dryingRetention,'retention'),rate=nonnegative(parameters.dryingKcalPerHour,'drying rate')
 for(const [lots,target] of [[opening,stock],[harvest,arrival]])for(const l of lots){if(!kinds.includes(l.kind))throw Error('unknown food');target[l.kind]+=nonnegative(l.kcal,'food')}
 const initial=Object.values(stock).reduce((a,b)=>a+b,0),acquired=Object.values(arrival).reduce((a,b)=>a+b,0)
 let consumed=0,spoiled=0,processingLoss=0,processed=0
 for(let d=0;d<days;d++){
  for(const k of kinds)stock[k]+=arrival[k]/days
  let need=requiredKcal/days
  for(const k of kinds){const eat=Math.min(need,stock[k]);stock[k]-=eat;need-=eat;consumed+=eat}
  let budget=dryingHours*rate/days
  for(const k of kinds.slice(0,3)){const amount=Math.min(stock[k],budget);stock[k]-=amount;budget-=amount;processed+=amount;stock.dried+=amount*retention;processingLoss+=amount*(1-retention)}
  for(const k of kinds){const loss=stock[k]*parameters[k];stock[k]-=loss;spoiled+=loss}
 }
 const closing=kinds.filter(k=>stock[k]>0).map(kind=>({kind,kcal:stock[kind]})),closingKcal=Object.values(stock).reduce((a,b)=>a+b,0)
 const residual=initial+acquired-consumed-spoiled-processingLoss-closingKcal
 if(Math.abs(residual)>1e-8*Math.max(1,initial+acquired))throw Error('food conservation')
 return {openingKcal:initial,acquiredKcal:acquired,consumedKcal:consumed,unmetKcal:Math.max(0,requiredKcal-consumed),spoiledKcal:spoiled,processingLossKcal:processingLoss,processedKcal:processed,closingKcal,closing,residual}
}
