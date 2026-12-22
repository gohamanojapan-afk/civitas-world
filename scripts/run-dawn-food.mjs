import {readFileSync} from 'node:fs'
import {settleDawnFood} from '../controller/dawn-food.mjs'
import {settleFoodQuarter} from '../engine/src/models/dawn-food.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id
for(const dry of [0,1000,2000]){const r=settleDawnFood(land,g,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'dry',hours:dry},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]}});console.log(JSON.stringify({dry,...r.food[0]}))}
for(const dryingHours of [0,100,1000])console.log(JSON.stringify({surplus:true,dryingHours,...settleFoodQuarter({opening:[{kind:'freshFish',kcal:1000000}],requiredKcal:0,days:30,dryingHours})}))
