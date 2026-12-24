import assert from 'node:assert/strict';
import {oceanNetworkStep,landWater} from '../../engine/src/models/dawn-lab-ocean-network.mjs';
const keys=['rain','infiltration','landEvap','et','transpiration','drain','runoff','lateral','evap','outlet','oceanEvap'];
function run(n,closed){
 const nodes=[8,4,0].map((base,i)=>({base,bands:[{z:base+2,area:1},{z:base+5,area:2}],sy:.2,lb:[{z:base+2,area:1}],ground:2e5,lake:0,pending:0,k:4,sill:base+2.05,pet:100,downstream:i===2?null:i+1,closedBasin:closed&&i===2,recharge:0,riverResidence:.1,landArea:2,soil:{surface:0,soil:50},soilParams:{capacity:100,infiltration:1800,pet:150,drainage:12,surfaceEvap:50,vegetationCover:.4},rain:0}));
 let state={nodes,ocean:1e8,air:0},initial=landWater(nodes)+1e8,maxError=0;
 const flux=Object.fromEntries(keys.map(k=>[k,0]));
 for(let i=0;i<3*n;i++){
 const z=oceanNetworkStep(state,[{i:0,j:1,k:200000},{i:1,j:2,k:200000}],1/n,{weights:[2,1,1]});
 state=z.state;for(const k of keys){assert.ok(Number.isFinite(z[k])&&z[k]>=0,k);flux[k]+=z[k];}
 maxError=Math.max(maxError,Math.abs(z.residual),Math.abs(initial-landWater(state.nodes)-state.ocean-state.air));
 assert.ok(maxError/initial<1e-10);
 assert.ok(state.ocean>=0&&state.air>=0&&state.nodes.every(x=>[x.ground,x.lake,x.pending,x.soil.surface,x.soil.soil].every(v=>v>=0)));
 }
 if(closed)assert.equal(flux.outlet,0);else assert.ok(flux.outlet>0);
 for(const k of keys.filter(k=>k!=='outlet'))assert.ok(flux[k]>0,k);
 const stocks={ocean:state.ocean,air:state.air,ground:state.nodes.reduce((a,x)=>a+x.ground,0),lake:state.nodes.reduce((a,x)=>a+x.lake,0),river:state.nodes.reduce((a,x)=>a+x.pending,0),soil:state.nodes.reduce((a,x)=>a+(x.soil.surface+x.soil.soil)*x.landArea*1000,0)};
 return {n,closed,flux,stocks,maxError,terminalLake:state.nodes[2].lake};
}
for(const closed of [false,true]){
 const a=[96,384,1536].map(n=>run(n,closed));
 const errors={};
 for(const k of keys){const x=a[1].flux[k],y=a[2].flux[k];errors[k]=Math.abs(x-y)/Math.max(1,y);}
 console.log(JSON.stringify({closed,runs:a,errors}));
 assert.ok(Object.values(errors).every(e=>e<.05),JSON.stringify(errors));
}
