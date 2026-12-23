// Lumped unconfined aquifer with distributed land elevations.
// Areas in km2, elevations in m, volume in m3.
export function distributedAquifer(bands,base,yieldFraction,volume){
 if(!bands.length||!Number.isFinite(base)||!(yieldFraction>0&&yieldFraction<=1)||!Number.isFinite(volume)||volume<0||bands.some(b=>!Number.isFinite(b.z)||b.z<=base||!Number.isFinite(b.area)||b.area<=0))throw RangeError('aquifer');
 const sorted=[...bands].sort((a,b)=>a.z-b.z);
 const capacity=sorted.reduce((s,b)=>s+(b.z-base)*b.area*1e6*yieldFraction,0);
 let remaining=Math.min(volume,capacity),head=base,area=sorted.reduce((s,b)=>s+b.area,0),wet=0;
 for(const b of sorted){
  const need=(b.z-head)*area*1e6*yieldFraction;
  if(remaining<need){head+=remaining/(area*1e6*yieldFraction);break;}
  remaining-=need;head=b.z;area-=b.area;wet+=b.area;
 }
 return {head,ground:Math.min(volume,capacity),overflow:Math.max(0,volume-capacity),capacity,saturatedArea:wet};
}
export function distributedAquiferStep(bands,base,yieldFraction,ground,recharge,lake,k,dt){
 if(![ground,recharge,lake,k,dt].every(Number.isFinite)||ground<0||recharge<0||lake<0||k<0||dt<=0)throw RangeError('step');
 const a=distributedAquifer(bands,base,yieldFraction,ground+recharge);
 // Drain only through exposed saturated elevation bands. Explicit bounded flux.
 const potential=bands.reduce((s,b)=>s+k*b.area*Math.max(0,a.head-b.z)*dt,0);
 const q=Math.min(a.ground,potential);
 const b=distributedAquifer(bands,base,yieldFraction,a.ground-q);
 return {...b,lake:lake+a.overflow+q,overflow:a.overflow,seepage:q,residual:ground+recharge+lake-b.ground-(lake+a.overflow+q)};
}

// Explicit immutable geometry snapshot; rebuild after terrain changes.
export function prepareAquifer(bands,base,sy){
 const zero=distributedAquifer(bands,base,sy,0);
 const sorted=[...bands].sort((a,b)=>a.z-b.z);
 let area=sorted.reduce((s,b)=>s+b.area,0),head=base,wet=0;
 const segments=sorted.map(b=>{const slope=area*1e6*sy,need=(b.z-head)*slope;
 const seg={head,slope,need,z:b.z,wet,area:b.area};head=b.z;area-=b.area;wet+=b.area;return seg;});
 return volume=>{
 if(!Number.isFinite(volume)||volume<0)throw RangeError('volume');
 let remaining=Math.min(volume,zero.capacity),head=base,wet=0;
 for(const s of segments){if(remaining<s.need){head=s.head+remaining/s.slope;break;}remaining-=s.need;head=s.z;wet+=s.area;}
 return {head,ground:Math.min(volume,zero.capacity),overflow:Math.max(0,volume-zero.capacity),capacity:zero.capacity,saturatedArea:wet};
 };
}
