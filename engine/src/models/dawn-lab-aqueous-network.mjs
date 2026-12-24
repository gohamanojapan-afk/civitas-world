import {habitatTransport} from './dawn-lab-microbial-habitat-transport.mjs';
const species=['labileC','ammonium','nitrite','nitrate','phosphate'];
export const emptyHabitat=names=>({resources:Object.fromEntries(species.map(k=>[k,0])),guilds:Object.fromEntries(names.map(k=>[k,{active:0,dormant:0}]))});
export function mobileTotals(s){
 const r=s.resources,b=Object.values(s.guilds).reduce((a,g)=>a+g.active+g.dormant,0);
 return [r.labileC+b,r.ammonium+r.nitrite+r.nitrate+.1*b,r.phosphate+.01*b,b];
}
// All habitats use a COMMON reference area (kg per reference m²); ratios of m³
// give the same fractions as depth. Existing W3 habitatTransport performs donor
// limited one-way exchange. Aquatic habitats store transported stocks, no reactions.
// Local drainage is after the lateral solve; all pending arrivals precede new spills.
export function advectNetwork(soil,waters,ocean,hydro,{mobile=.1,returnSolutes=true,capillaryMobile=mobile,phytoMobile=0}={}){
 const {transfers,soilDrain}=hydro; if(!transfers||!soilDrain)throw RangeError('hydro trace required');
 const net=soil.map(()=>[0,0,0]),moved={lateral:[0,0,0,0],drain:[0,0,0,0],arrival:[0,0,0,0],exchange:[0,0,0,0],spill:[0,0,0,0],capillary:[0,0,0,0]};
 function read(i,k){return k==='ocean'?ocean:k==='soil'?soil[i]:waters[i][k];}
 function write(i,k,value){if(k==='ocean')ocean=value;else if(k==='soil')soil[i]=value;else waters[i][k]=value;}
 function move(e,kind){
  const {from,to,source,target,q,donorWater}=e;
  if(![q,donorWater].every(Number.isFinite)||q<0||q>donorWater+Math.max(1e-8,donorWater*1e-12))throw RangeError('water transfer trace');
  if(!q)return;
  const a=read(from,source),b=read(to,target),initial=mobileTotals(a);
  const z=habitatTransport(a,b,{down:q,surfaceWater:donorWater,deepWater:0,mobile:kind==="capillary"?capillaryMobile:mobile});
  const end=mobileTotals(z.surface),f=initial.map((v,k)=>v-end[k]);
  if(phytoMobile&&a.phyto&&b.phyto&&['lake','river','ocean'].includes(source)&&['lake','river','ocean'].includes(target)){
   const fraction=Math.min(1,q/donorWater)*phytoMobile;
   const body=a.phyto.body*fraction,reserve=a.phyto.reserve*fraction;
   z.surface.phyto={body:a.phyto.body-body,reserve:a.phyto.reserve-reserve};
   z.deep.phyto={body:b.phyto.body+body,reserve:b.phyto.reserve+reserve};
   f[0]+=body+reserve;f[1]+=.1*body;f[2]+=.01*body;
  }
  for(let k=0;k<4;k++)moved[kind][k]+=f[k];
  if(from!==to)for(let k=0;k<3;k++){net[from][k]-=f[k];if(to!==null)net[to][k]+=f[k];}
  write(from,source,z.surface);write(to,target,z.deep);
 }
 if(returnSolutes)for(const e of hydro.capillaryRise??[])move(e,"capillary");
 for(const e of transfers.lateral)move({from:e.u,to:e.v,source:'ground',target:'ground',q:e.q,donorWater:e.donorWater},'lateral');
 for(const e of transfers.arrivals)move(e,'arrival');
 for(const e of soilDrain)move(e,'drain');
 for(const e of transfers.local)move(e,'exchange');
 for(const e of transfers.spills)move(e,'spill');
 return {soil,waters,ocean,net,moved};
}
