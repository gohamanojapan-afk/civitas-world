import {prepareAquifer} from './dawn-lab-distributed-aquifer.mjs';
// Linear depth attenuation, uniform elevation bands; rates mm/year, volumes m3.
export function capillaryTransfer(x,dt){
 const {reach,rate,bands}=x.capillary;
 if(![reach,rate,dt].every(Number.isFinite)||reach<=0||rate<0||dt<=0||!bands.length||bands.some(b=>!Number.isFinite(b.z)||!Number.isFinite(b.rise)||b.rise<0||!Number.isFinite(b.area)||b.area<=0))throw RangeError('capillary');
 const head=prepareAquifer(x.bands,x.base,x.sy)(x.ground).head;
 const primitive=z=>{const h=z-head;return h<=0?h:h>=reach?reach/2:h-h*h/(2*reach);};
 const total=bands.reduce((s,b)=>s+b.area,0);
 const weight=bands.reduce((s,b)=>s+b.area*(b.rise===0?Math.max(0,Math.min(1,1-(b.z-head)/reach)):(primitive(b.z+b.rise)-primitive(b.z))/b.rise),0)/total;
 const scale=x.landArea*1000,capacity=x.soilParams.capacity,deficit=Math.max(0,capacity-x.soil.soil);
 const q=Math.min(x.ground,deficit*scale,rate*dt*scale*Math.max(0,Math.min(1,weight))*deficit/capacity);
 return {ground:x.ground-q,soil:{...x.soil,soil:x.soil.soil+q/scale},q,weight};
}
