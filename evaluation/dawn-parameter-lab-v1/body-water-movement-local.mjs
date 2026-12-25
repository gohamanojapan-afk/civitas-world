import assert from 'node:assert/strict';
import {move} from './road-layer.mjs';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
const t=performance.now();let cases=0,maxResidual=0;
for(const q of [0,.3,1,2])for(const death of [0,.2,1])for(const release of [0,.5,1]){
 const g={nodes:[{parent:0},{parent:1}],edges:[{u:0,v:1,cost:1}],roads:{none:new Set()},key:e=>[Math.min(e.u,e.v),Math.max(e.u,e.v)].join(':')};
 const s={parents:[{soil:[0,0,0]},{soil:[0,0,0]}],animals:[{body:[1,.1,.01],reserve:[.2,0,0]},{body:[0,0,0],reserve:[0,0,0]}]};
 move(g,s,'none',[{u:0,v:1,f:q}],0);
 const moved=s.animals[1].body[0];
 const a=waterTransferStep({a:2,b:0,carrion:0,soil:0},[{from:'a',to:'b',rate:moved}],1);
 const b=waterTransferStep(a.state,[{from:'b',to:'carrion',rate:death}],1);
 const c=waterTransferStep(b.state,[{from:'carrion',to:'soil',rate:release}],1);
 const errors=[a.state.b-2*moved,b.state.carrion-2*moved*death,c.state.soil-2*moved*death*release,Object.values(c.state).reduce((x,y)=>x+y,0)-2,a.residual,b.residual,c.residual];
 for(const e of errors){maxResidual=Math.max(maxResidual,Math.abs(e));assert.ok(Math.abs(e)<1e-9);}
 assert.ok(Object.values(c.state).every(x=>x>=-1e-12));cases++;
}
console.log(JSON.stringify({cases,maxResidual,elapsed:performance.now()-t}));
