import assert from 'node:assert/strict';
import {epsStep} from '../../engine/src/models/dawn-lab-microbial-eps.mjs';
for(const n of [192,384,768])for(const annualRain of [.014,.3,1,2.2])for(const initialLabile of [.003,.01,.03])for(const investment of [0,.1,.3,.6])for(const protection of [false,true]){
 const dt=1/n;let eps=0,labile=initialLabile,active=.006,co2=0,water=.02,vapor=0,runoff=0,rain=0,production=0,decay=0,wet=0,maxC=0,maxW=0;
 for(let i=0;i<3*n;i++){
  const input=annualRain*dt*(i%n<n/4?4:0);rain+=input;water+=input;
  const spill=Math.max(0,water-.1);water-=spill;runoff+=spill;
  const moisture=water/(water+.02);
  const e=epsStep({eps,labile,active},{dt,investment,moisture});eps=e.eps;labile=e.labile;production+=e.production;decay+=e.decay;
  const evaporation=Math.min(water,.5*dt*moisture*(protection?e.evaporationFactor:1));water-=evaporation;vapor+=evaporation;
  const growth=Math.min(labile,active*2*moisture*dt);labile-=growth;active+=growth*.5;co2+=growth*.5;
  const death=active*(-Math.expm1(-(.1+.5*(1-moisture))*dt));active-=death;labile+=death;
  wet+=moisture*dt;
  maxC=Math.max(maxC,Math.abs(eps+labile+active+co2-(initialLabile+.006)));maxW=Math.max(maxW,Math.abs(water+vapor+runoff-.02-rain));
 }
 assert.ok(maxC<1e-10&&maxW<1e-10);assert.ok([eps,labile,active,co2,water,vapor,runoff].every(v=>Number.isFinite(v)&&v>=0));
 console.log(JSON.stringify({n,annualRain,initialLabile,investment,protection,eps,active,labile,co2,water,vapor,runoff,production,decay,wet,maxC,maxW}));
}
