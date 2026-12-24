import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {oceanNetworkStep,landWater} from '../../engine/src/models/dawn-lab-ocean-network.mjs';
const keys=['rain','infiltration','landEvap','et','drain','runoff','lateral','evap','outlet','oceanEvap'];
const elevations=[[24,20,16,20,24],[16,12,8,12,16],[8,6,4,6,8],[4,2,2,3,4],[0,0,1,2,3]];
function run(n){
 const nodes=[],edges=[],weights=[];
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
 const i=y*5+x,base=elevations[y][x],closed=x>=3;
 const terminal=closed?23:20;
 const downstream=i===terminal?null:y<4?i+5:closed?i-1:i-1;
 // bottom middle routes west; bottom right routes west to closed terminal.
 nodes.push({base,bands:[{z:base+2,area:1},{z:base+5,area:2}],sy:.2,lb:[{z:base+2,area:1}],ground:2e5,lake:0,pending:0,k:4,sill:base+2.05,pet:100,downstream,closedBasin:closed&&i===terminal,recharge:0,riverResidence:.1,landArea:2,soil:{surface:0,soil:50},soilParams:{capacity:100,infiltration:1800,pet:150,drainage:12,surfaceEvap:50,vegetationCover:.4},rain:0});
 weights.push(1+base/24);
 if(y<4)edges.push({i,j:i+5,k:200000});
 if(x<4&&x!==2)edges.push({i,j:i+1,k:200000});
 }
 for(let i=0;i<25;i++){let j=i,seen=new Set();while(j!==null){assert.ok(!seen.has(j));seen.add(j);j=nodes[j].downstream;}assert.ok(seen.has(i%5>=3?23:20));}
 let state={nodes,ocean:8e8,air:0},initial=landWater(nodes)+8e8,maxError=0;
 const flux=Object.fromEntries(keys.map(k=>[k,0])),start=performance.now();
 for(let i=0;i<3*n;i++){
 const z=oceanNetworkStep(state,edges,1/n,{weights});state=z.state;
 for(const k of keys){assert.ok(Number.isFinite(z[k])&&z[k]>=0,k);flux[k]+=z[k];}
 maxError=Math.max(maxError,Math.abs(initial-landWater(state.nodes)-state.ocean-state.air),Math.abs(z.residual));
 assert.ok(maxError/initial<1e-10);
 assert.ok(state.ocean>=0&&state.air>=0&&state.nodes.every(x=>[x.ground,x.lake,x.pending,x.soil.surface,x.soil.soil].every(v=>Number.isFinite(v)&&v>=0)));
 }
 const ms=performance.now()-start;
 const tiles=state.nodes.map((x,i)=>({i,base:x.base,closed:i%5>=3,ground:x.ground,lake:x.lake,river:x.pending,soil:x.soil.soil,surface:x.soil.surface,head:x.head}));
 const stocks={ocean:state.ocean,air:state.air};
 for(const k of ['ground','lake','river','soil','surface'])stocks[k]=tiles.reduce((a,x)=>a+x[k]*(k==='soil'||k==='surface'?2000:1),0);
 assert.ok(flux.outlet>0&&flux.lateral>0&&tiles[23].lake>tiles[20].lake);
 return {n,ms,maxError,flux,stocks,tiles};
}
const runs=[96,384,1536].map(run),a=runs[1],b=runs[2];
const relative=(x,y)=>Math.abs(x-y)/Math.max(1,Math.abs(y));
const errors={stocks:Object.fromEntries(Object.keys(b.stocks).map(k=>[k,relative(a.stocks[k],b.stocks[k])])),flux:Object.fromEntries(keys.map(k=>[k,relative(a.flux[k],b.flux[k])]))};
const tileErrors=Object.fromEntries(['ground','lake','river','soil','surface'].map(k=>[k,Math.max(...b.tiles.map((t,i)=>relative(a.tiles[i][k],t[k])))]));
console.log(JSON.stringify({runs,errors,tileErrors}));
assert.ok(Object.values(errors.stocks).every(e=>e<.05),JSON.stringify(errors.stocks));
assert.ok(Object.values(errors.flux).every(e=>e<.05),JSON.stringify(errors.flux));
