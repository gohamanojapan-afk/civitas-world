import assert from 'node:assert/strict';
import {decomposerStep} from '../../engine/src/models/dawn-lab-decomposer.mjs';
// Constant organic input represents external litter/dung/carrion supply, not closed ecosystem.
for(const n of [192,768])for(const scenario of ['normal','drought','cold','no-seed'])for(const dormancyRate of [0,4,12]){
 let s={litterN:2,dungN:1,carrionN:1,microbialN:scenario==='no-seed'?0:.1,mineralN:0,dormantN:0},maxResidual=0,annual=[],input=0;
 const initial=Object.values(s).reduce((a,b)=>a+b,0);
 for(let i=0;i<30*n;i++){
  const dt=1/n,dry=scenario==='drought'&&i>=5*n&&i<10*n,cold=scenario==='cold'&&i>=5*n&&i<10*n;
  s.litterN+=.6*dt;s.dungN+=.3*dt;s.carrionN+=.1*dt;input+=dt;
  const z=decomposerStep(s,{moisture:dry?0:1,temperatureActivity:cold?.1:1,dormancyRate},dt);s=z.state;
  maxResidual=Math.max(maxResidual,Math.abs(z.nResidual),Math.abs(initial+input-Object.values(s).reduce((a,b)=>a+b,0)));
  assert.ok(Object.values(s).every(v=>v>=-1e-12));
  if(i%n===n-1)annual.push({year:(i+1)/n,...s,organic:s.litterN+s.dungN+s.carrionN});
 }
 assert.ok(maxResidual<1e-8);
 console.log(JSON.stringify({n,scenario,dormancyRate,maxResidual,annual}));
}
