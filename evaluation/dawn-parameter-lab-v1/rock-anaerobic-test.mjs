import assert from 'node:assert/strict';
import {anaerobicStep,totals} from '../../engine/src/models/dawn-lab-rock-anaerobic.mjs';
for(const steps of [192,384,768])for(const h2 of [0,.01,1])for(const mode of ['none','oxygen','iron','sulfate','mixed'])for(const maintenance of [1,10,100]){
 let s={h2,o2:mode==='oxygen'||mode==='mixed'?.1:0,ferric:mode==='iron'||mode==='mixed'?.2:0,sulfate:mode==='sulfate'||mode==='mixed'?.1:0,ferrous:0,sulfide:0,water:10,co2:1,active:.01,dormant:0,dead:0,n:.1,p:.01,heat:0};
 const initial=totals(s);let fixed=0,err=0,unmet=0;
 for(let i=0;i<5*steps;i++){const z=anaerobicStep(s,{dt:1/steps,maintenance});s=z.state;fixed+=z.fixed;unmet+=z.unmet;err=Math.max(err,...totals(s).map((v,k)=>Math.abs(v-initial[k])));assert.ok(err<1e-9);assert.ok(Object.values(s).every(v=>Number.isFinite(v)&&v>=-1e-14));}
 if(!h2||mode==='none')assert.equal(fixed,0);
 console.log(JSON.stringify({steps,h2,mode,maintenance,fixed,unmet,err,state:s}));
}
