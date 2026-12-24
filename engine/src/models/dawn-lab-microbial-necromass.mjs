// Hydrolysis releases labile organic C and mineral N/P; provisional lumped enzyme model.
// No direct respiration here: released carbon pays subsequent maintenance/growth costs.
export function necromassStep(s,{dt,rate=20,halfBiomass=.01,moisture=1}){
 const active=s.guilds.decomposer?.active??0;
 if(![dt,rate,halfBiomass,moisture,active,s.deadC,s.deadN,s.deadP,s.resources.labileC,s.resources.ammonium,s.resources.phosphate].every(v=>Number.isFinite(v)&&v>=0)||!halfBiomass||moisture>1)throw RangeError('necromass inputs');
 const f=-Math.expm1(-rate*active/(halfBiomass+active)*moisture*dt);
 const released={C:s.deadC*f,N:s.deadN*f,P:s.deadP*f};
 return {state:{...s,deadC:s.deadC-released.C,deadN:s.deadN-released.N,deadP:s.deadP-released.P,resources:{...s.resources,labileC:s.resources.labileC+released.C,ammonium:s.resources.ammonium+released.N,phosphate:s.resources.phosphate+released.P}},released};
}
