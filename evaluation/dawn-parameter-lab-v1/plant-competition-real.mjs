import {readFileSync,writeFileSync} from 'node:fs';
import {realHydroNode} from '../../engine/src/models/dawn-lab-real-hydro-node.mjs';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
const cp=JSON.parse(readFileSync(new URL('normal-history-y4-checkpoint.json',import.meta.url),'utf8'));
const [rate,, ,rows,links]=JSON.parse(cp.config);
const results={};
for(const name of ['normal','wet']){
 let s=rows.map(r=>({...realHydroNode(r,{depth:3}),capillary:{reach:3,rate,bands:r.bands},capillaryMaxStep:1/1536,plantGuilds:[{cover:.3,rootDepth:.5,cost:.1,growth:1,mortality:1,seedRate:.001},{cover:.3,rootDepth:5,cost:.3,growth:1,mortality:1,seedRate:.001}]}));
 const edges=links.map(x=>({...x,interfaceSill:Math.max(s[x.i].base,s[x.j].base)+5,k:100*365*30*Math.sqrt((rows[x.i].areaKm2+rows[x.j].areaKm2)/2)/x.distanceKm}));
 const stock=xs=>xs.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil)*x.landArea*1000,0);
 const initial=stock(s);let balance=initial,err=0;const annual=[];
 for(let t=0;t<48*6;t++){
  s.forEach((x,i)=>x.rain=rows[i].monthlyPrecipitationMm[Math.floor((t%48)/4)]*12*(name==='wet'&&t<48?10:1));
  const z=rainNetworkStep(s,edges,1/48);s=z.state;balance+=z.rain-z.evap-z.et-z.landEvap-z.outlet;err=Math.max(err,Math.abs(balance-stock(s)));
  if(err>.1||s.some(x=>!Number.isFinite(x.ground)||x.ground<0||x.soil.soil<0||x.plantGuilds.some(p=>!Number.isFinite(p.cover)||p.cover<0)||x.plantGuilds.reduce((a,p)=>a+p.cover,0)>1+1e-12))throw Error('budget or cover');
  if((t+1)%48===0){const area=s.reduce((a,x)=>a+x.landArea,0);annual.push({year:(t+1)/48,ground:s.reduce((a,x)=>a+x.ground,0),cover:[0,1].map(j=>s.reduce((a,x)=>a+x.landArea*x.plantGuilds[j].cover,0)/area),err,tiles:s.map(x=>({id:x.id,ground:x.ground,soil:x.soil.soil,cover:x.plantGuilds.map(p=>p.cover)}))});}
 }
 results[name]=annual;
}
writeFileSync('plant-competition-real.json',JSON.stringify(results));
console.log(JSON.stringify(Object.fromEntries(Object.entries(results).map(([k,v])=>[k,v.map(({tiles,...r})=>r)])),null,2));
