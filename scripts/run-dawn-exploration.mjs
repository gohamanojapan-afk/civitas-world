import {readFileSync} from 'node:fs'
import {exploreDawn} from '../controller/dawn-exploration.mjs'
import {recallKnowledge} from '../engine/src/models/dawn-exploration.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8')),land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,home=land.patches.findIndex(p=>p.id===g.humans[0].patchId),targets=land.patches[home].neighbors.map(i=>land.patches[i].id)
for(const hours of [0,100,500,1000,2000,4000]){const a=exploreDawn(land,g,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'explore',hours},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]},targetsByTribe:{[id]:targets}});console.log(JSON.stringify({hours,...a.exploration[0],foodCostKcal:a.foodCostKcal,knowledge:a.knowledge[0].records,confidenceAfterYear:recallKnowledge(a.knowledge[0].records,1204)[0].confidence}))}
