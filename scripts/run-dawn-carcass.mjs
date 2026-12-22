import {butcherCarcass,loadMaterials} from '../engine/src/models/dawn-carcass.mjs'
import {guilds} from '../controller/dawn-ecology.mjs'
for(const g of guilds.slice(0,3)){const x=butcherCarcass({activity:g.id,heads:10,meatKgPerHead:g.carcassKg});for(const capacity of [0,25,100])console.log(JSON.stringify({activity:g.id,...x,remainingCargoCapacity:capacity,cargo:loadMaterials(x.materials,capacity)}))}
