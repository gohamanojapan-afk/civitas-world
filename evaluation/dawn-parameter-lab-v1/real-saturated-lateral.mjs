import {readFile} from 'node:fs/promises';
import {realHydroNode} from '../../engine/src/models/dawn-lab-real-hydro-node.mjs';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
export function compareRealLateral(rows,links){
 const results=[];
 for(const saturatedThickness of [false,true])for(const conductivity of [1,100]){
 let s=rows.map(x=>realHydroNode(x)),edges=links.map(x=>({...x,saturatedThickness,k:conductivity*365*30*Math.sqrt((rows[x.i].areaKm2+rows[x.j].areaKm2)/2)/x.distanceKm})),budget=0,err=0,lateral=0,rain=0,evap=0,outlet=0;
 const sum=xs=>xs.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0);
 for(let t=0;t<96;t++){s.forEach((x,i)=>x.rain=rows[i].monthlyPrecipitationMm[Math.floor(t/8)]*12);let z=rainNetworkStep(s,edges,1/96);s=z.state;rain+=z.rain;evap+=z.evap+z.et+z.landEvap;outlet+=z.outlet;lateral+=z.lateral;budget+=z.rain-z.evap-z.et-z.landEvap-z.outlet;err=Math.max(err,Math.abs(budget-sum(s)));if(err>.1||s.some(x=>x.ground<0||x.lake<0||x.soil.soil<0||x.soil.soil>100))throw Error('budget');}
 results.push({saturatedThickness,conductivity,rain,evap,outlet,lateral,stock:sum(s),ground:s.reduce((a,x)=>a+x.ground,0),lake:s.reduce((a,x)=>a+x.lake,0),dryGround:s.reduce((a,x,i)=>a+(rows[i].monthlyPrecipitationMm.every(v=>v===0)?x.ground:0),0),err});
 }return results;
}

const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));console.log(JSON.stringify(compareRealLateral(await read('./real-terrain-bands.json'),await read('./real-lateral-links.json'))));
