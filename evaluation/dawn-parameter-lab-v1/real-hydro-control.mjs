import {readFile} from 'node:fs/promises';
import {realHydroNode} from '../../engine/src/models/dawn-lab-real-hydro-node.mjs';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
export function runRealControl(rows){
 let s=rows.map(x=>realHydroNode(x)),budget=0,err=0,rain=0,evap=0,outlet=0;
 const sum=xs=>xs.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0);
 for(let t=0;t<96;t++){s.forEach((x,i)=>x.rain=rows[i].monthlyPrecipitationMm[Math.floor(t/8)]*12);let z=rainNetworkStep(s,[],1/96);s=z.state;rain+=z.rain;evap+=z.evap+z.et+z.landEvap;outlet+=z.outlet;budget+=z.rain-z.evap-z.et-z.landEvap-z.outlet;err=Math.max(err,Math.abs(budget-sum(s)));if(err>.1||s.some(x=>x.ground<0||x.lake<0||x.soil.soil<0||x.soil.soil>100))throw Error('budget');}
 return {tiles:s.length,rain,evap,outlet,stock:sum(s),ground:s.reduce((a,x)=>a+x.ground,0),lake:s.reduce((a,x)=>a+x.lake,0),err};
}

console.log(JSON.stringify(runRealControl(JSON.parse(await readFile(new URL('./real-terrain-bands.json',import.meta.url),'utf8')))));
