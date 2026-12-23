import {prepareAquifer} from './dawn-lab-distributed-aquifer.mjs';
// Root access is a linear function of water-table depth, integrated over elevation bands.
// Direct uptake is limited by unmet transpiration demand, not added to potential ET.
export function rootGroundwaterUptake(x,soilTranspiration,dt){
 const {rootDepth=0,vegetationCover=0,rootAccess=1,pet=600}=x.soilParams;
 if(![rootDepth,vegetationCover,rootAccess,pet,soilTranspiration,dt,x.ground].every(v=>Number.isFinite(v)&&v>=0)||vegetationCover>1||rootAccess>1||dt<=0)throw RangeError('root uptake');
 if(!rootDepth||!vegetationCover||!rootAccess||!x.ground)return {ground:x.ground,q:0,weight:0};
 const bands=x.capillary?.bands??x.bands.map(b=>({...b,rise:0}));
 const head=prepareAquifer(x.bands,x.base,x.sy)(x.ground).head;
 const primitive=z=>{const h=z-head;return h<=0?h:h>=rootDepth?rootDepth/2:h-h*h/(2*rootDepth);};
 const total=bands.reduce((s,b)=>s+b.area,0);
 const weight=Math.max(0,Math.min(1,bands.reduce((s,b)=>s+b.area*(b.rise===0?Math.max(0,Math.min(1,1-(b.z-head)/rootDepth)):(primitive(b.z+b.rise)-primitive(b.z))/b.rise),0)/total));
 const demand=Math.max(0,pet*dt*vegetationCover*rootAccess-soilTranspiration);
 const q=Math.min(x.ground,demand*x.landArea*1000*weight);
 return {ground:x.ground-q,q,weight};
}
