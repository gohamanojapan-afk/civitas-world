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
 const bottom=Math.min(...bands.map(b=>b.z)),top=Math.max(...bands.map(b=>b.z+(b.rise??0))),full=bands.reduce((s,b)=>s+b.area,0);
 const topV=volumeAtLevel(bands,top);
 let level=bottom;
 if(volume>=topV&&volume>0)level=top+(volume-topV)/(full*1e6);
 else if(volume>0){let lo=bottom,hi=top;for(let i=0;i<48;i++){const m=(lo+hi)/2;if(volumeAtLevel(bands,m)<volume)lo=m;else hi=m;}level=(lo+hi)/2;}
 const area=volume===0?0:bands.reduce((s,b)=>s+b.area*((b.rise??0)>0?Math.min(1,Math.max(0,(level-b.z)/b.rise)):Number(level>=b.z)),0);
 return {level,area};
}
