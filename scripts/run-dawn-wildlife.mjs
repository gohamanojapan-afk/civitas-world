import {readFileSync} from 'node:fs'
import {evaluateDawnWildlife} from '../controller/dawn-wildlife.mjs'
import {wildlifeCasualties} from '../engine/src/models/dawn-wildlife-risk.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,i=land.patches.findIndex(p=>p.id===g.humans[0].patchId)
for(const lions of [0,5,20])for(const hours of [0,16200,32400]){
 const animals=[...g.nature.animals[i]];animals[4]=lions
 const x=wildlifeCasualties({animals,areaKm2:land.patches[i].areaKm2,workers:60,exposedHours:hours,random:()=>.5})
 console.log(JSON.stringify({hypothetical:lions!==0,lions,hours,expectedContacts:x.expectedContacts,expectedInjuries:x.expectedInjuries,expectedDeaths:x.expectedDeaths}))
}
const r=evaluateDawnWildlife(land,g,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]},seed:42})
console.log(JSON.stringify({actualGenesis:r.casualties,food:r.food}))
