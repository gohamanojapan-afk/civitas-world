import {readFileSync} from 'node:fs'
import {spinupFish,harvestWithFish} from '../controller/dawn-fish.mjs'
import {fishQuarter} from '../engine/src/models/dawn-fish.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),a=spinupFish(land),id=g.humans[0].id,i=a.patchIds.indexOf(g.humans[0].patchId)
console.log(JSON.stringify({wetPatches:a.stock.filter(x=>x>0).length,totalKg:a.stock.reduce((x,y)=>x+y,0),founderKg:a.stock[i],capacity:a.capacity[i]}))
for(const hours of [0,5000,10000,20000,28400]){
 const r=harvestWithFish(land,g,a,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours},{id:'gazelle',hours:28400-hours}]}})
 console.log(JSON.stringify({hours,...r.receipts[0],fishClosing:r.aquatic.stock[i],nextNatural:fishQuarter(r.aquatic.stock[i],a.capacity[i]).stock}))
}
