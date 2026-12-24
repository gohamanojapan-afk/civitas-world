// Mineral mass and mineral-bound P are finite stocks, separate from organic CNP.
export function soilWeatheringStep(s,soil,rock,rockP,{dt,rate=.02,moisture=1,enabled=true}){
 if(![soil,rock,rockP,dt,rate,moisture].every(v=>Number.isFinite(v)&&v>=0)||moisture>1)throw RangeError('weathering inputs');
 const f=enabled?-Math.expm1(-rate*moisture*dt):0;
 const formed=rock*f,releasedP=rockP*f;
 return {state:{...s,resources:{...s.resources,phosphate:s.resources.phosphate+releasedP}},soil:soil+formed,rock:rock-formed,rockP:rockP-releasedP,formed,releasedP};
}
export function soilHydraulicCapacity(soil,{reference=1,minimum=.05,maximum=3}={}){
 if(![soil,reference,minimum,maximum].every(Number.isFinite)||soil<0||reference<=0||minimum<=0||maximum<minimum)throw RangeError('soil capacity');
 return Math.max(minimum,Math.min(maximum,soil/reference));
}
