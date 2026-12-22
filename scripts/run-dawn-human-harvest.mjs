import {readFileSync} from 'node:fs'
import {harvestDawnQuarter} from '../controller/dawn-human-harvest.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../evaluation/'+p,import.meta.url),'utf8'))
const land=read('dawn-landscape-v1/map.json'),g=read('dawn-landscape-v2/genesis.json'),id=g.humans[0].id
for(const [name,requests] of Object.entries({control:[],mixed:[{id:'water',hours:4000},{id:'hare',hours:10000},{id:'gazelle',hours:10000},{id:'wild-bovid',hours:6400},{id:'forbs',hours:2000}],hare:[{id:'water',hours:4000},{id:'hare',hours:28400}],gazelle:[{id:'water',hours:4000},{id:'gazelle',hours:28400}],bovid:[{id:'water',hours:4000},{id:'wild-bovid',hours:28400}]})){
 const r=harvestDawnQuarter(land,g,{requestsByTribe:{[id]:requests}})
 console.log(JSON.stringify({name,...r.receipts[0]}))
}
