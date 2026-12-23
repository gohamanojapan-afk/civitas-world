// Geometric accessibility only; no extraction or biological assumptions.
export function shallowGroundwaterArea(bands,head,ground,depths=[0,1,3,10]){
 if(!Number.isFinite(head)||!Number.isFinite(ground)||ground<0||!bands.length||bands.some(b=>!Number.isFinite(b.z)||!Number.isFinite(b.rise)||b.rise<0||!Number.isFinite(b.area)||b.area<=0)||depths.some(x=>!Number.isFinite(x)||x<0))throw RangeError('accessibility');
 const total=bands.reduce((s,b)=>s+b.area,0);
 const area=depths.map(depth=>ground===0?0:bands.reduce((s,b)=>s+b.area*(b.rise===0?Number(head+depth>=b.z):Math.max(0,Math.min(1,(head+depth-b.z)/b.rise))),0));
 return {total,depths,area};
}
