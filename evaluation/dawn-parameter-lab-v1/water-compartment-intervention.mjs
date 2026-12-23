import assert from 'node:assert/strict';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
// Three geographic compartments, atmosphere and condensed water in each.
// Illustrative rates and masses, not Earth calibration.
for(const n of [192,768])for(const alpha of [0,.3,1,1.7]){
 let s={a1:10,a2:40,a3:50,w1:100,w2:800,w3:99000},annual=[],rain=0,maxResidual=0;
 const initial=Object.values(s).reduce((a,b)=>a+b,0);
 for(let i=0;i<130*n;i++){
  const t=i/n,season=1+.5*Math.sin(2*Math.PI*t),f=t>=100&&t<105?alpha:1;
  const edges=[['a3','a1',2*season*f],['a2','a1',1*season*f],['a1','a2',3],['a1','a3',2],['a2','a3',4],['a3','a2',3],['a1','w1',20],['a2','w2',20],['a3','w3',20],['w1','a1',2],['w2','a2',.5],['w3','a3',.01],['w1','w3',.3],['w2','w3',.1]].map(([from,to,rate])=>({from,to,rate}));
  const z=waterTransferStep(s,edges,1/n);s=z.state;rain+=z.flows.find(x=>x.from==='a1'&&x.to==='w1').q;
  maxResidual=Math.max(maxResidual,Math.abs(Object.values(s).reduce((a,b)=>a+b,0)-initial));
  assert.ok(Object.values(s).every(v=>v>=-1e-10));
  if(i%n===n-1){annual.push({year:(i+1)/n,...s,rain});rain=0;}
 }
 assert.ok(maxResidual<1e-7);
 console.log(JSON.stringify({n,alpha,maxResidual,annual}));
}
