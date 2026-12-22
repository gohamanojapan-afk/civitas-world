import {readFileSync} from 'node:fs'
import {exploreDawn} from '../controller/dawn-exploration.mjs'
import {planExpedition,executeExpedition} from '../controller/dawn-expedition.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8')),land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,home=land.patches.findIndex(p=>p.id===g.humans[0].patchId),targets=land.patches[home].neighbors.map(i=>land.patches[i].id)
const knowledge=exploreDawn(land,g,{requestsByTribe:{[id]:[{id:'explore',hours:1000}]},targetsByTribe:{[id]:targets}}).knowledge
g.foodInventories[0].lots=[{kind:'dried',kcal:1000000}]
for(const targetId of targets)for(const people of [5,10,20]){const options={id,targetId,people,huntHours:people*30,knowledge},p=planExpedition(land,g,options);if(p.feasible){const a=executeExpedition(land,g,options);console.log(JSON.stringify({targetId,people,hours:p.totalHours,ration:p.rationKcal,heads:a.actual.heads,delivered:a.actual.deliveredKcal,net:a.netKcal}))}else console.log(JSON.stringify({targetId,people,feasible:false}))}
