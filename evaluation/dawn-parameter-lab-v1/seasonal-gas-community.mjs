import assert from 'node:assert/strict';
import {atmosphereCommunityStep as step} from '../../engine/src/models/dawn-lab-atmosphere-community.mjs';
import {initialAtmosphere} from '../../engine/src/models/dawn-lab-atmosphere.mjs';
import {poolNames} from '../../engine/src/models/dawn-lab-organic-pools.mjs';
const profiles={constant:t=>.5,seasonal:t=>t<.5?.9:.1,flood:t=>t<.25?.99:(.5-.25*.99)/.75,reverse:t=>t<.75?(.5-.25*.99)/.75:.99};
for(const resolution of [96,192,384])for(const [profile,water] of Object.entries(profiles)){
 let s={air:initialAtmosphere(10332),soil:{N2:0,O2:0,CO2:0,Ar:0},bio:{plant:1,reserve:.1,ammonium:.001,phosphate:.0001,nitrite:0,nitrate:.01,pools:Object.fromEntries(poolNames.map(p=>[p,{C:.2,N:.02,P:.002}])),biomass:{decomposer:.001,ammonia:.001,nitrite:.001,denitrifier:.001}}};
 let maxError=0,flux={decomposition:0,ammoniaOxidation:0,nitriteOxidation:0,denitrification:0},meanWater=0,meanO2=0,meanPlant=0,meanLight=0;
 const years=30;
 for(let i=0;i<years*resolution;i++){
  const saturation=water((i%resolution+.5)/resolution),light=Math.min(1,saturation/.3);
  const z=step(s,{dt:1/resolution,assimilation:.2*s.bio.plant/resolution*light,geometry:{area:1,depth:.3,porosity:.45,saturation}});
  s=z.state;
  for(const v of Object.values(z.residual)){assert.ok(Math.abs(v)<1e-10);maxError=Math.max(maxError,Math.abs(v));}
  for(const k of Object.keys(flux))flux[k]+=z.flux[k];
  assert.ok([...Object.values(s.air),...Object.values(s.soil),...Object.values(s.bio.biomass),...Object.values(s.bio.pools).flatMap(Object.values),...Object.values(s.bio).filter(v=>typeof v==='number')].every(v=>Number.isFinite(v)&&v>=0));
  meanWater+=saturation/(years*resolution);meanLight+=light/(years*resolution);
  if(i>= (years-1)*resolution){meanO2+=s.soil.O2/resolution;meanPlant+=s.bio.plant/resolution;}
 }
 assert.ok(Math.abs(meanWater-.5)<1e-10);
 console.log(JSON.stringify({profile,resolution,years,meanWater,meanLight,meanO2,meanPlant,plant:s.bio.plant,biomass:s.bio.biomass,flux,maxError}));
}
