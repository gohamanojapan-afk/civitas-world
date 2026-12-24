import assert from 'node:assert/strict';
import {rhizosphereExchange} from '../../engine/src/models/dawn-lab-rhizosphere-exchange.mjs';
for(const n of [192,384,768])for(const reserveC of [.001,.01])for(const phosphorus of [.00001,.0002])for(const access of [0,.25,1])for(const enabled of [false,true])for(const reserveFloor of [0,.0005]){
 let s={plant:{carbon:.02,reserveC,phosphorus},fungus:{carbon:.001,phosphorus:.0001},resources:{phosphate:.0002,co2:0,oxygen:.1}};
 const total=x=>[x.plant.carbon+x.plant.reserveC+x.fungus.carbon+x.resources.co2,x.plant.phosphorus+x.fungus.phosphorus+x.resources.phosphate];
 const initial=total(s);let paid=0,transfer=0,resp=0,growth=0;
 for(let i=0;i<n;i++){
  const uptake=Math.min(s.resources.phosphate,s.fungus.carbon*.02*access/n);s.resources.phosphate-=uptake;s.fungus.phosphorus+=uptake;
  const z=rhizosphereExchange(s,{dt:1/n,access,enabled,reserveFloor});s=z.state;paid+=z.paid;transfer+=z.phosphorus;resp+=z.resp;
  const g=Math.min(s.plant.reserveC,Math.max(0,s.plant.phosphorus*200-s.plant.carbon),s.plant.carbon/n);s.plant.reserveC-=g;s.plant.carbon+=g;growth+=g;
  assert.ok(total(s).every((v,k)=>Math.abs(v-initial[k])<1e-12));assert.ok(Object.values(s).flatMap(Object.values).every(v=>Number.isFinite(v)&&v>=0));
 }
 console.log(JSON.stringify({n,reserveC,phosphorus,access,enabled,reserveFloor,paid,transfer,resp,growth,plant:s.plant.carbon,fungus:s.fungus.carbon}));
}
