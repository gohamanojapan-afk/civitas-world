// Temporary conservative circulation support; kg C and molecular O2 per m².
export function environmentConditionerStep(s,{dt,strength=1,targetLabileC=.02,rate=4,energyPerKgC=39000,efficiency=.3,energyDemand=0}){
 for(const v of [dt,strength,targetLabileC,rate,s.resources.labileC,s.resources.co2,s.resources.oxygen,energyPerKgC,efficiency,energyDemand])if(!Number.isFinite(v)||v<0)throw new Error('Invalid EC input');
 if(strength>1||efficiency>1)throw new Error('Invalid EC strength');
 const ratio=31.9988/12.011;
 const carbon=Math.min(Math.max(0,s.resources.labileC-targetLabileC)*(-Math.expm1(-rate*strength*dt)),s.resources.oxygen/ratio);
 const oxygen=carbon*ratio;
 const released=carbon*energyPerKgC,available=released*efficiency;
 const used=Math.min(available,energyDemand),unused=available-used;
 // No energy carry-over or external energy; unused work potential dissipates.
 const dissipated=released-used;
 return {state:{...s,resources:{...s.resources,labileC:s.resources.labileC-carbon,co2:s.resources.co2+carbon,oxygen:Math.max(0,s.resources.oxygen-oxygen)}},correction:{carbon,oxygen},energy:{released,available,used,unused,dissipated}};
}
