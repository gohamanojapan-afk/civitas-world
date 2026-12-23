// Humus in kg C/m2; capacity in mm. No water is created by changing capacity.
export function humusWaterCapacity(base,humus,{maxGain=.5,halfSaturation=1}={}){
 if(![base,humus,maxGain,halfSaturation].every(Number.isFinite)||base<=0||humus<0||maxGain<0||halfSaturation<=0)throw RangeError('humus capacity');
 return base*(1+maxGain*humus/(halfSaturation+humus));
}
export function resizeSoilWater(soil,capacity){
 const excess=Math.max(0,soil.soil-capacity);
 return {...soil,soil:soil.soil-excess,surface:soil.surface+excess};
}
