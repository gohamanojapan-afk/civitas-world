// Stocks kg elemental C/N and molecular O2. Energy unit is provisional kg-C-equivalent.
// No growth or ATP calibration here. Nitrogen species tracked as kg N.
export const maintenancePathways={
 decomposer:{inputs:{labileC:1,oxygen:32/12},outputs:{co2:1}},
 ammonia:{inputs:{ammonium:1,oxygen:48/14},outputs:{nitrite:1}},
 nitrite:{inputs:{nitrite:1,oxygen:16/14},outputs:{nitrate:1}},
 denitrifier:{inputs:{labileC:1,nitrate:14/15},outputs:{co2:1,n2:14/15}},
 fixer:{inputs:{labileC:1,oxygen:32/12},outputs:{co2:1}},
 solubilizer:{inputs:{labileC:1,oxygen:32/12},outputs:{co2:1}}
};
export function maintenancePathwayStep(s,{guild,demand,yieldPerReaction=1}){
 const p=maintenancePathways[guild];
 if(!p||![demand,yieldPerReaction,...Object.values(s)].every(v=>Number.isFinite(v)&&v>=0)||!yieldPerReaction||![...Object.keys(p.inputs),...Object.keys(p.outputs)].every(k=>Number.isFinite(s[k])))throw RangeError('maintenance inputs');
 const extent=Math.min(demand/yieldPerReaction,...Object.entries(p.inputs).map(([k,v])=>s[k]/v));
 const state={...s};
 for(const [k,v] of Object.entries(p.inputs))state[k]=Math.max(0,state[k]-extent*v);
 for(const [k,v] of Object.entries(p.outputs))state[k]+=extent*v;
 const supplied=Math.min(demand,extent*yieldPerReaction);
 return {state,extent,supplied,unmet:demand-supplied};
}
