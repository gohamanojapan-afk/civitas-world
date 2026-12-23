import assert from 'node:assert/strict';
import {routeWaterStep} from '../../engine/src/models/dawn-lab-water-routing.mjs';
// Synthetic drainage network, not geographic Nile data.
const base=[{id:'a',area:100,elevation:900,downstream:'c',rate:12,channel:0},{id:'b',area:300,elevation:700,downstream:'c',rate:12,channel:0},{id:'c',area:50,elevation:200,downstream:'d',rate:6,channel:0},{id:'d',area:200,elevation:10,downstream:null,rate:2,channel:0}];
for(const n of [192,768,3072])for(const alpha of [0,1,3]){
 let tiles=base.map(t=>({...t})),input=0,outlet=0,err=0,annual=[],yearOut=0,peak=0,yearIn=0;
 for(let i=0;i<30*n;i++){
  const wet=i%n<n/4,f=i>=10*n&&i<15*n?alpha:1;
  const runoff=[wet?400*f/n:0,wet?200*f/n:0,0,0];
  const z=routeWaterStep(tiles,runoff,1/n);tiles=z.tiles;input+=z.input;outlet+=z.outlet;yearOut+=z.outlet;yearIn+=z.input;peak=Math.max(peak,tiles[2].channel);
  err=Math.max(err,Math.abs(input-outlet-tiles.reduce((a,t)=>a+t.channel,0)),Math.abs(z.residual));
  assert.ok(tiles.every(t=>t.channel>=0));
  if(i%n===n-1){annual.push({year:(i+1)/n,input:yearIn,outlet:yearOut,peak,stocks:tiles.map(t=>t.channel)});yearOut=yearIn=peak=0;}
 }
 assert.ok(err<1e-3);
 console.log(JSON.stringify({n,alpha,err,annual}));
}
// One mm from 100 km2 becomes 2 mm on 50 km2 if transferred completely.
const pulse=routeWaterStep([{id:'a',area:100,elevation:2,downstream:'b',rate:1000,channel:0},{id:'b',area:50,elevation:1,downstream:null,rate:0,channel:0}],[1,0],1);
assert.ok(pulse.incomingDepth[1]===2&&pulse.tiles[1].channel===100000);
const reverse=routeWaterStep([...base].reverse(),[0,0,2,1],.1),forward=routeWaterStep(base,[1,2,0,0],.1);
assert.ok(forward.tiles.every(t=>t.channel===reverse.tiles.find(u=>u.id===t.id).channel));
