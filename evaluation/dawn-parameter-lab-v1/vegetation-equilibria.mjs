import {vegetationRun} from '../../engine/src/models/dawn-lab-vegetation.mjs';
// Fixed positive moisture, zero pressure, positive seed: v=S at equilibrium.
// Roots: (1-v)[gamma+(alpha-beta)v+beta*v*v]=0.
for(const gamma of [.003,.005,.007]){
 const discriminant=(.04-.08)**2-4*.08*gamma;
 const roots=discriminant>=0?[(-(.04-.08)-Math.sqrt(discriminant))/(2*.08),(-(.04-.08)+Math.sqrt(discriminant))/(2*.08),1]:[1];
 for(const [v,soil] of [[.1,.1],[.1,1],[.8,1]]){
  const r=vegetationRun({initial:{v,soil},years:1000,overrides:{naturalRecovery:gamma}});
  console.log(JSON.stringify({gamma,roots,initial:{v,soil},year300:r.history[300].state,year1000:r.history[1000].state}));
 }
}
