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

 // Closed-system paired experiment: identical initial inventories, no recharge.
 for(const steps of [96,192,384]){
 const results=[];
 for(const recycle of [false,true]){
 let s={h2:.05,o2:0,ferric:.2,sulfate:.1,ferrous:0,sulfide:0,water:10,co2:1,active:.01,dormant:0,dead:.02,fermenter:.001,n:.1,p:.01,heat:0};
 const initial=recyclingTotals(s);let produced=0,consumed=0,heat=0,fixed=0,unmet=0,fermenterUnmet=0,maxError=0;
 for(let i=0;i<30*steps;i++){
 const old=s;const z=recyclingStep(s,{dt:1/steps,recycle});s=z.state;
 const b=z.energyBudget,p=2*z.fermented,c=old.h2+p-s.h2;
 assert.ok(c>=-1e-12);
 assert.ok(Math.abs(b.fermentationReleased-6*z.fermented)<1e-12);
 assert.ok(Math.abs(b.fermenterMaintenanceDemand-b.fermenterMaintenanceUsed-b.fermenterMaintenanceUnmet)<1e-12);
 assert.ok(s.heat>=old.heat-1e-12);
 produced+=p;consumed+=c;heat+=s.heat-old.heat;fixed+=z.fixed;unmet+=b.redoxMaintenanceUnmet;fermenterUnmet+=b.fermenterMaintenanceUnmet;
 maxError=Math.max(maxError,...recyclingTotals(s).map((v,k)=>Math.abs(v-initial[k])));
 assert.ok(maxError<1e-8);
 assert.ok(Object.values(s).every(v=>Number.isFinite(v)&&v>=-1e-14));
 }
 assert.ok(Math.abs(.05+produced-consumed-s.h2)<1e-8);
 assert.ok(heat<=initial[7]+1e-8);
 assert.ok(recycle?produced>0:produced===0);
 results.push({recycle,produced,consumed,heat,fixed,unmet,fermenterUnmet,maxError,finalActive:s.active,finalDormant:s.dormant,remainingChemicalEnergy:initial[7]-s.heat});
 }
 console.log(JSON.stringify({experiment:'closed-hydrogen-cycle',steps,results,deltaFixed:results[1].fixed-results[0].fixed,deltaUnmet:results[1].unmet-results[0].unmet}));
 }
