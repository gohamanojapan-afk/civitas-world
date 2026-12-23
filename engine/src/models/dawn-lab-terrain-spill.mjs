// Synthetic elevation bands: each area km2 at floor elevation m.
export function basinGeometry(bands,volume){
 if(!Number.isFinite(volume)||volume<0||!bands.length||bands.some(b=>!Number.isFinite(b.z)||!Number.isFinite(b.area)||b.area<=0))throw RangeError('geometry');
 const sorted=[...bands].sort((a,b)=>a.z-b.z);let h=sorted[0].z,area=0,v=volume;
 for(const b of sorted){const need=(b.z-h)*area*1e6;if(v<need)return {level:h+v/(area*1e6),area};v-=need;h=b.z;area+=b.area;}
 return {level:h+v/(area*1e6),area:volume===0?0:area};
}
export function volumeAtLevel(bands,h){return bands.reduce((s,b)=>s+Math.max(0,h-b.z)*b.area*1e6,0);}
export function terrainSpillStep(bands,volume,sill,dt,rate=12){
 if(![sill,dt,rate].every(Number.isFinite)||dt<=0||rate<0)throw RangeError('spill');
 basinGeometry(bands,volume);
 const capacity=volumeAtLevel(bands,sill),spill=Math.max(0,volume-capacity)*(-Math.expm1(-rate*dt));
 return {volume:volume-spill,spill,capacity,...basinGeometry(bands,volume-spill)};
}
