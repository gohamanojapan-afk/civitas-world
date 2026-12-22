import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spinupFish,harvestWithFish} from '../controller/dawn-fish.mjs'
import {fishQuarter} from '../engine/src/models/dawn-fish.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),a=spinupFish(land),id=g.humans[0].id,i=a.patchIds.indexOf(g.humans[0].patchId)
console.log(JSON.stringify({wetPatches:a.stock.filter(x=>x>0).length,totalKg:a.stock.reduce((x,y)=>x+y,0),founderKg:a.stock[i],capacity:a.capacity[i]}))
let best=null
for(const hours of [...new Set([0,5000,10000,20000,28400,...Array.from({length:285},(_,i)=>i*100)])].sort((a,b)=>a-b)){
 const r=harvestWithFish(land,g,a,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours},{id:'gazelle',hours:28400-hours}]}})
 const receipt=r.receipts[0],fish=receipt.rows.find(x=>x.activity==='fish'),oldCatch=Math.min(a.stock[i],hours*a.parameters.catchKgPerHour*a.stock[i]/a.capacity[i])
 assert.ok(Math.abs(a.stock[i]-r.aquatic.stock[i]-fish.kg)<1e-8)
 assert.ok(receipt.rows.reduce((n,x)=>n+x.hours,0)<=28400)
 const row={hours,...receipt,oldCatch,fishClosing:r.aquatic.stock[i],nextNatural:fishQuarter(r.aquatic.stock[i],a.capacity[i]).stock}
 if(!best||row.foodKcal>best.foodKcal)best=row
 if([0,5000,10000,20000,28400].includes(hours))console.log(JSON.stringify(row))
}

console.log(JSON.stringify({bestGrid100Hours:best}))
