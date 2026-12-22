import {populationQuarter} from '../engine/src/models/dawn-population.mjs'
import {settleDawnPopulation} from '../controller/dawn-population.mjs'
import {readFileSync} from 'node:fs'
for(const coverage of [0,.25,.5,.75,1]){let sums={births:0,naturalDeaths:0,hungerDeaths:0,closingPopulation:0};for(let seed=1;seed<=1000;seed++){let x=seed;const random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};const a=populationQuarter({population:100,requiredKcal:100,consumedKcal:100*coverage,random});for(const k of Object.keys(sums))sums[k]+=a[k]/1000}console.log(JSON.stringify({coverage,...sums}))}
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8')),land=read('dawn-landscape-v1/map.json'),g=read('dawn-genesis-v3/genesis.json'),id=g.humans[0].id
console.log(JSON.stringify(settleDawnPopulation(land,g,{requestsByTribe:{[id]:[{id:'water',hours:4000},{id:'fish',hours:16300},{id:'gazelle',hours:12100}]}}).demographics))
