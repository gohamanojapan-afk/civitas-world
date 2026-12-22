import {readFileSync} from 'node:fs'
import {compareDawnDefense} from '../controller/dawn-defense.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id,i=land.patches.findIndex(p=>p.id===g.humans[0].patchId)
for(const lions of [0,5,20]){const s=structuredClone(g);s.nature.animals[i][4]=lions;let best=null;for(let h=0;h<=5000;h+=100){const x=compareDawnDefense(land,s,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]},pledges:[{id,hours:5000}],guardHours:h});const row={lions,h,protection:x.protection,netHours:x.netHours,foodCostKcal:x.foodCostKcal,avoidedDeaths:x.avoidedDeaths};if(!best||row.netHours>best.netHours)best=row;if(h%1000===0)console.log(JSON.stringify(row))}console.log(JSON.stringify({best}))}
