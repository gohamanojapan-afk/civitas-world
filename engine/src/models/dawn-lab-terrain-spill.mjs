// Synthetic elevation bands: each area km2 at floor elevation m.
export function basinGeometry(bands,volume){
 if(!Number.isFinite(volume)||volume<0||!bands.length||bands.some(b=>!Number.isFinite(b.z)||!Number.isFinite(b.area)||b.area<=0))throw RangeError('geometry');
 if(bands.some(b=>b.rise!==undefined))return smoothGeometry(bands,volume);
 const sorted=[...bands].sort((a,b)=>a.z-b.z);let h=sorted[0].z,area=0,v=volume;
 for(const b of sorted){const need=(b.z-h)*area*1e6;if(v<need)return {level:h+v/(area*1e6),area};v-=need;h=b.z;area+=b.area;}
 return {level:h+v/(area*1e6),area:volume===0?0:area};
}
export function volumeAtLevel(bands,h){return bands.reduce((s,b)=>{const d=Math.max(0,h-b.z),w=b.rise??0;if(!Number.isFinite(w)||w<0)throw RangeError('rise');return s+b.area*1e6*(w===0?d:d<w?d*d/(2*w):d-w/2);},0);}
export function terrainSpillStep(bands,volume,sill,dt,rate=12){
 if(![sill,dt,rate].every(Number.isFinite)||dt<=0||rate<0)throw RangeError('spill');
 basinGeometry(bands,volume);
 const capacity=volumeAtLevel(bands,sill),spill=Math.max(0,volume-capacity)*(-Math.expm1(-rate*dt));
 return {volume:volume-spill,spill,capacity,...basinGeometry(bands,volume-spill)};
}

function smoothGeometry(bands,volume){
 const knots=[...new Set(bands.flatMap(b=>[b.z,b.z+(b.rise??0)]))].sort((a,b)=>a-b);
 for(const b of bands)if(!Number.isFinite(b.rise??0)||(b.rise??0)<0)throw RangeError('rise');
 if(volume===0)return {level:knots[0],area:0};
 const areaAt=h=>bands.reduce((s,b)=>s+b.area*((b.rise??0)>0?Math.min(1,Math.max(0,(h-b.z)/b.rise)):Number(h>=b.z)),0);
 for(let i=0;i<knots.length-1;i++){
  const lo=knots[i],hi=knots[i+1],v0=volumeAtLevel(bands,lo),v1=volumeAtLevel(bands,hi);
  if(volume>v1||v1===v0)continue;
  const a=areaAt(lo),s=bands.reduce((t,b)=>t+((b.rise??0)>0&&lo>=b.z&&lo<b.z+b.rise?b.area/b.rise:0),0);
  const d=(volume-v0)/1e6,x=2*d/(a+Math.sqrt(a*a+2*s*d));
  const level=lo+Math.min(hi-lo,x);
  return {level,area:areaAt(level)};
 }
 const top=knots.at(-1),area=areaAt(top);
 return {level:top+(volume-volumeAtLevel(bands,top))/(area*1e6),area};
}
