import assert from 'node:assert/strict';
import {boundedLateral} from '../../engine/src/models/dawn-lab-bounded-lateral.mjs';
import {terrainSpillStep} from '../../engine/src/models/dawn-lab-terrain-spill.mjs';
import {routeWaterStep} from '../../engine/src/models/dawn-lab-water-routing.mjs';
import {waterTransferStep} from '../../engine/src/models/dawn-lab-water-compartments.mjs';
// Synthetic volumes m3, time years; no geographic calibration.
const sum=x=>x.reduce((a,b)=>a+b,0);
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b)),JSON.stringify({a,b,tol}));
const aq=(base,ground)=>({base,bands:[{z:base+10,area:1}],sy:.2,ground});
const edge=[{i:0,j:1,k:200000}];
const flat=boundedLateral([aq(0,1e6),aq(0,1e6)],edge,1);
close(flat.moved,0);
const flatHead=boundedLateral([aq(0,1e6),aq(0,0)],edge,1);
assert.ok(flatHead.moved>0);close(sum(flatHead.ground),1e6);
const slope=k=>boundedLateral([aq(k,1e6),aq(0,1e6)],edge,.1);
assert.ok(slope(4).moved>slope(1).moved);
const bands=[{z:0,area:1}];
const closed=terrainSpillStep(bands,2e6,10,1);
const open=terrainSpillStep(bands,2e6,1,1);
close(closed.spill,0);assert.ok(open.spill>0);close(open.volume+open.spill,2e6);
const base=[{id:'a',area:2,elevation:10,downstream:'c',rate:4,channel:0},{id:'b',area:1,elevation:8,downstream:'c',rate:4,channel:0},{id:'c',area:3,elevation:1,downstream:null,rate:2,channel:0}];
function run(n,mode){
 let tiles=base.map(x=>({...x})),stocks={ocean:1e7,air:0},input=0,outlet=0,rain=0,evap=0,maxError=0;
 for(let i=0;i<5*n;i++){
  let runoff=[100/n,100/n,0];
  if(mode==='cycle'){
   const z=waterTransferStep(stocks,[{from:'ocean',to:'air',rate:.1}],1/n);stocks=z.state;evap+=z.flows[0].q;
   const q=stocks.air*(-Math.expm1(-2/n));stocks.air-=q;rain+=q;runoff=[q/3000,q/3000,0];
  }
  const z=routeWaterStep(tiles,runoff,1/n);tiles=z.tiles;input+=z.input;outlet+=z.outlet;
  if(mode!=='external')stocks.ocean+=z.outlet;
  const expected=1e7+(mode==='cycle'?0:input)-(mode==='external'?outlet:0);
  const actual=sum(tiles.map(t=>t.channel))+stocks.ocean+stocks.air;
  maxError=Math.max(maxError,Math.abs(expected-actual),Math.abs(z.residual));
  close(expected,actual,1e-10);assert.ok(tiles.every(t=>t.channel>=0)&&stocks.ocean>=0&&stocks.air>=0);
 }
 return {n,mode,input,outlet,rain,evap,stocks,channel:sum(tiles.map(t=>t.channel)),maxError};
}
const results=[];
for(const mode of ['external','finite','cycle']){
 const a=[96,384,1536].map(n=>run(n,mode));results.push(...a);
 for(const key of ['outlet','channel','input']){close(a[1][key],a[2][key],.02);assert.ok(Math.abs(a[1][key]-a[2][key])<=Math.abs(a[0][key]-a[2][key])+1e-6);}
 assert.ok(a[2].outlet>0);
 if(mode==='finite')close(a[2].stocks.ocean-1e7,a[2].outlet);
 if(mode==='cycle')assert.ok(a[2].rain>0&&a[2].evap>0);
}
console.log(JSON.stringify({flat:flat.moved,flatHead:flatHead.moved,gentle:slope(1).moved,steep:slope(4).moved,closed:closed.spill,open:open.spill,results},null,2));
