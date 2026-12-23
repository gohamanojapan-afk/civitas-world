import assert from 'node:assert/strict';
import {basinNetworkStep} from '../../engine/src/models/dawn-lab-basin-network.mjs';
const make=(closed)=>[{id:'up',elevation:100,downstream:'low',inbox:0,params:{area:30,basinArea:3,referenceVolume:1e5,closed:false,outletRate:20},state:{land:{surface:0,soil:50,ground:100},lake:0,pending:0}},{id:'low',elevation:10,downstream:null,inbox:0,params:{area:10,basinArea:6,referenceVolume:2e6,closed},state:{land:{surface:0,soil:50,ground:100},lake:0,pending:0}}];
const total=ts=>ts.reduce((a,t)=>a+t.inbox+t.state.lake+t.state.pending+t.params.area*1000*Object.values(t.state.land).reduce((a,b)=>a+b,0),0);
for(const n of [768,3072])for(const closed of [false,true])for(const alpha of [0,1,3]){
 let tiles=make(closed),net=total(tiles),err=0,annual=[],outlet=0,received=0;
 for(let i=0;i<40*n;i++){
 const f=i>=20*n&&i<25*n?alpha:1;
 const z=basinNetworkStep(tiles,[{rain:i%n<n/4?1600*f:0},{rain:i%n<n/4?80:0}],1/n);
 tiles=z.tiles;net+=z.input-z.evaporation-z.outlet;outlet+=z.outlet;received+=tiles[1].inbox;
 err=Math.max(err,Math.abs(net-total(tiles)),Math.abs(z.residual));
 assert.ok(tiles.every(t=>[t.inbox,t.state.lake,t.state.pending,...Object.values(t.state.land)].every(v=>v>=0)));
 if(i%n===n-1){annual.push({year:(i+1)/n,received,outlet,low:tiles[1].state});outlet=received=0;}
 }
 assert.ok(err<.001);console.log(JSON.stringify({n,closed,alpha,err,annual}));
}
const t=make(true),f=[{rain:1600},{rain:80}];
const a=basinNetworkStep(t,f,.01),b=basinNetworkStep([...t].reverse(),[...f].reverse(),.01);
assert.ok(JSON.stringify(a.tiles)===JSON.stringify([...b.tiles].reverse()));
