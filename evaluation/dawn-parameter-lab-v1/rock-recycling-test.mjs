import assert from 'node:assert/strict';
import {recyclingStep,recyclingTotals} from '../../engine/src/models/dawn-lab-rock-recycling.mjs';
for(const steps of [96,192,384])for(const recycle of [false,true])for(const recharge of [false,true])for(const mode of ['iron','sulfate','mixed']){
 let s={h2:.05,o2:0,ferric:mode==='sulfate'?0:.2,sulfate:mode==='iron'?0:.1,ferrous:0,sulfide:0,water:10,co2:1,active:.01,dormant:0,dead:.02,fermenter:.001,n:.1,p:.01,heat:0};
 let reserveH=recharge?.2:0,reserveO=recharge?.1:0;
 const total=()=>recyclingTotals({...s,h2:s.h2+reserveH,o2:s.o2+reserveO});
 const initial=total();let err=0,fixed=0,fermented=0,before,after;
 for(let i=0;i<30*steps;i++){
 if(i===15*steps){before=s.active;s.h2+=reserveH;s.o2+=reserveO;reserveH=reserveO=0;}
 const z=recyclingStep(s,{dt:1/steps,recycle});s=z.state;fixed+=z.fixed;fermented+=z.fermented;
 if(i===16*steps)after=s.active;
 err=Math.max(err,...total().map((v,k)=>Math.abs(v-initial[k])));
 assert.ok(err<1e-8);assert.ok(Object.values(s).every(v=>Number.isFinite(v)&&v>=-1e-14));
 }
 console.log(JSON.stringify({steps,recycle,recharge,mode,fixed,fermented,before,after,err,state:s}));
}
