import assert from 'node:assert/strict';
import {windErosionStep} from '../../engine/src/models/dawn-lab-wind-erosion.mjs';
// EC-06c5b: three equal 1 m² cells, kg/m², 192 steps/year, deterministic.
const start=performance.now(),rows=[],ids=['a','b','c'],pk=['mineral','sorbed'];
const zero=()=>({mass:0,C:0,N:0,P:0});
const init=(wet=0,cover=0)=>({
 tiles:Object.fromEntries(ids.map((id,i)=>[id,{plants:cover?{p:{carbon:cover}}:{},water:{surface:wet},deadC:i===0?.2:0,deadN:i===0?.02:0,deadP:i===0?.002:0,dissolvedP:.004+i*.001}])),
 soil:{a:10,b:10,c:10},exported:zero(),particleP:{tiles:{a:{mineral:.08,sorbed:.02},b:{mineral:0,sorbed:0},c:{mineral:0,sorbed:0}},exported:{mineral:.001,sorbed:.002}}
});
const totals=s=>[Object.values(s.soil).reduce((a,b)=>a+b,0)+s.exported.mass,...['C','N','P'].map(k=>Object.values(s.tiles).reduce((a,t)=>a+t['dead'+k],0)+s.exported[k]),...pk.map(k=>ids.reduce((a,id)=>a+s.particleP.tiles[id][k],s.particleP.exported[k]))];
const step=(s,edges,opt)=>windErosionStep(s.tiles,s.soil,s.exported,edges,{...opt,particleP:s.particleP});
let warned=false;
function budget(){const ms=performance.now()-start;if(ms>4500&&!warned){warned=true;console.warn('budget diagnostic',JSON.stringify({completed:rows.length,elapsed:ms,memory:process.memoryUsage().heapUsed}));}assert.ok(ms<6000,'budget stop');}
for(const enabled of [false,true])for(const wet of [0,.05])for(const open of [false,true]){
 let s=init(wet);const before=totals(s),edges=[{from:'a',to:'b'},{from:'b',to:'c'},...(open?[{from:'c',to:null}]:[])];let maxErr=0;
 for(let i=0;i<192;i++){
  budget();const opts={dt:1/192,wind:1,enabled},copy=structuredClone(s);
  const legacy=windErosionStep(s.tiles,s.soil,s.exported,edges,opts);
  const z=step(s,edges,opts),{particleP,...base}=z;
  assert.deepEqual(base,legacy);assert.deepEqual(s,copy);s=z;
  maxErr=Math.max(maxErr,...totals(s).map((v,k)=>Math.abs(v-before[k])));
  assert.ok(maxErr<1e-10);
  assert.ok([...Object.values(s.soil),...Object.values(s.exported),...Object.values(s.particleP.exported),...ids.flatMap(id=>[...Object.values(s.particleP.tiles[id]),s.tiles[id].deadC,s.tiles[id].deadN,s.tiles[id].deadP])].every(v=>Number.isFinite(v)&&v>=0));
  for(const [i,id] of ids.entries())assert.equal(s.tiles[id].dissolvedP,.004+i*.001);
 }
 for(const k of pk){assert.equal(s.particleP.tiles.b[k]>0,enabled);assert.equal(s.particleP.tiles.c[k]>0,enabled);assert.equal(s.particleP.exported[k]>init().particleP.exported[k],enabled&&open);}
 rows.push({enabled,wet,open,received:s.particleP.tiles.b,downstream:s.particleP.tiles.c,exported:s.particleP.exported,maxErr});
}
for(const open of [false,true])for(const k of pk)assert.ok(rows.find(r=>r.enabled&&r.open===open&&r.wet===0).received[k]>rows.find(r=>r.enabled&&r.open===open&&r.wet>0).received[k]);
// Analytical control: unequal edge weights, simultaneous transfer (incoming material cannot move again in this step).
const s=init(),edges=[{from:'a',to:'b',weight:3},{from:'a',to:null,weight:1},{from:'b',to:'c'}],opt={dt:1,rate:1,wind:1.2,protect:false};
const z=step(s,edges,opt),fraction=1-Math.exp(-1),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12);
for(const k of pk){const initial=s.particleP.tiles.a[k];near(z.particleP.tiles.a[k],initial*(1-fraction));near(z.particleP.tiles.b[k],initial*fraction*.75);near(z.particleP.exported[k],s.particleP.exported[k]+initial*fraction*.25);assert.equal(z.particleP.tiles.c[k],0);}
for(const opt of [{dt:0},{dt:1,wind:.2},{dt:1,enabled:false}])assert.deepEqual(step(s,edges,opt).particleP,s.particleP);
assert.deepEqual(step(s,[{from:'a',to:'b',weight:0}],{dt:1}).particleP,s.particleP);
const covered=step(init(0,.3),edges,{dt:1}),bare=step(s,edges,{dt:1});assert.ok(covered.particleP.tiles.b.mineral<bare.particleP.tiles.b.mineral);
for(const mutate of [x=>{x.particleP.tiles.a.mineral=-1;},x=>{x.particleP.tiles.a.sorbed=NaN;},x=>{delete x.particleP.tiles.b;},x=>{x.soil.a=0;},x=>{x.particleP.exported.mineral=Infinity;},x=>{x.particleP.tiles.a.dissolved=1;}]){
 const x=init();mutate(x);assert.throws(()=>step(x,edges,{dt:1}),RangeError);
}
const empty=init();empty.soil.c=0;assert.ok(step(empty,edges,{dt:1}).particleP.tiles.c.mineral===0);
budget();console.log(JSON.stringify({ecWindParticleP:rows,analytical:{fraction,received:z.particleP.tiles.b,exported:z.particleP.exported},maxErr:Math.max(...rows.map(r=>r.maxErr)),elapsed:performance.now()-start,heapUsed:process.memoryUsage().heapUsed,steps:8*192,legacyParity:'exact'}));
