import assert from 'node:assert/strict';
import {rockRedoxStep} from '../../engine/src/models/dawn-lab-rock-redox.mjs';
const totals=s=>[s.co2+s.biomass,2*s.h2+2*s.water+2*s.biomass,2*s.o2+2*s.co2+s.water+s.biomass,s.n+.1*s.biomass,s.p+.01*s.biomass,237*s.h2+480*s.biomass+s.heat];
for(const steps of [192,384,768])for(const h2 of [0,.1,1])for(const o2 of [0,.05,.5])for(const maintenance of [1,10,100]){
 let s={h2,o2,water:10,co2:1,biomass:.01,n:.1,p:.01,heat:0},initial=totals(s),fixed=0,reaction=0,unmet=0,err=0;
 for(let i=0;i<3*steps;i++){
 const z=rockRedoxStep(s,{dt:1/steps,maintenance});s=z.state;fixed+=z.fixed;reaction+=z.reaction;unmet+=z.unmet;
 err=Math.max(err,...totals(s).map((v,k)=>Math.abs(v-initial[k])));
 assert.ok(err<1e-9);assert.ok(Object.values(s).every(v=>Number.isFinite(v)&&v>=-1e-14));
 }
 if(!h2||!o2)assert.equal(fixed,0);
 console.log(JSON.stringify({steps,h2,o2,maintenance,fixed,reaction,unmet,err,state:s}));
}
