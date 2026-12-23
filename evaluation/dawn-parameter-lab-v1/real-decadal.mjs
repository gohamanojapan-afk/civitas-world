import {readFile} from 'node:fs/promises';
import {realHydroNode} from '../../engine/src/models/dawn-lab-real-hydro-node.mjs';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
export function compareRealLateral(rows,links,{n=48,years=10,initialDepth=0,sillOffset=5}={}){
 const results=[];
 {
 const conductivity=100;let s=rows.map(x=>realHydroNode(x));s.forEach(x=>x.ground=initialDepth*x.bands.reduce((a,b)=>a+b.area,0)*1e6*x.sy);let edges=links.map(x=>({...x,interfaceSill:Math.max(s[x.i].base,s[x.j].base)+sillOffset,k:conductivity*365*30*Math.sqrt((rows[x.i].areaKm2+rows[x.j].areaKm2)/2)/x.distanceKm})),budget=0,err=0,lateral=0,rain=0,evap=0,outlet=0;
 const sum=xs=>xs.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0);
 budget=sum(s);const initialStock=budget;for(let t=0;t<years*n;t++){s.forEach((x,i)=>x.rain=rows[i].monthlyPrecipitationMm[Math.floor((t%n)/(n/12))]*12);let z=rainNetworkStep(s,edges,1/n);s=z.state;rain+=z.rain;evap+=z.evap+z.et+z.landEvap;outlet+=z.outlet;lateral+=z.lateral;budget+=z.rain-z.evap-z.et-z.landEvap-z.outlet;err=Math.max(err,Math.abs(budget-sum(s)));if(err>.1||s.some(x=>x.ground<0||x.lake<0||x.soil.soil<0||x.soil.soil>100))throw Error('budget');if((t+1)%n===0){const year=(t+1)/n;
 results.push({n,year,initialDepth,sillOffset,initialStock,conductivity,rain,evap,outlet,lateral,stock:sum(s),ground:s.reduce((a,x)=>a+x.ground,0),lake:s.reduce((a,x)=>a+x.lake,0),tiles:s.map((x,i)=>({id:x.id,ground:x.ground,lake:x.lake,soil:x.soil.soil,head:x.head,rain:rows[i].monthlyPrecipitationMm.reduce((a,b)=>a+b,0),area:rows[i].areaKm2})),dryGround:s.reduce((a,x,i)=>a+(rows[i].monthlyPrecipitationMm.every(v=>v===0)?x.ground:0),0),err});}}
 }return results;
}

const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));const rows=await read('./real-terrain-bands.json'),ids=new Set(rows.map(x=>x.id)),earth=await read('../../world/data/earth-v1.json');const by=new Map(earth.tiles.filter(x=>ids.has(x.id)).map(x=>[x.id,x]));console.log(JSON.stringify({geometry:rows.map(x=>{const t=by.get(x.id);return {id:x.id,lat:t.lat,lon:t.lon,ring:t.ring}}),arms:compareRealLateral(rows,await read('./real-lateral-links.json'),{n:Number(process.argv[2]??48),years:Number(process.argv[3]??10),initialDepth:Number(process.argv[4]??0)})}));
