import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs';
import {auditHydroGeography} from '../../engine/src/models/dawn-lab-hydro-geography.mjs';
import {regionalGeometry,regionalGroundStep} from '../../engine/src/models/dawn-lab-regional-geometry.mjs';
const scope=JSON.parse(await readFile(new URL('../../world/scenarios/nile-sahara-scope-v2.json',import.meta.url),'utf8'));
const {rows,edges:adj,summary}=auditHydroGeography(await loadFixedScenarioGeography(),scope);
const by=new Map(rows.map(r=>[r.id,r]));
const distance=(a,b)=>{const rad=Math.PI/180,p=a.lat*rad,q=b.lat*rad,h=Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin((b.lon-a.lon)*rad/2)**2;return 6371000*2*Math.asin(Math.sqrt(Math.min(1,h)));};
// SI area, elevation and depth. Uniform provisional aquifer; no inferred lithology.
const nodes=rows.map(r=>({id:r.id,area:r.landAreaKm2*1e6,elevation:r.terrain?.elevationM,thickness:30,yield:.1,conductivity:1000,outlet:null}));
const links=adj.map(([a,b])=>({a,b,distance:distance(by.get(a),by.get(b)),width:Math.sqrt(Math.min(by.get(a).landAreaKm2,by.get(b).landAreaKm2)*1e6)}));
const {geometry,edges}=regionalGeometry(nodes,links);
const sum=d=>nodes.reduce((a,n)=>a+d[n.id]*n.area,0);
const results=[],frames=[];
for(const n of [96,192,384]){
 let d=Object.fromEntries(nodes.map(v=>[v.id,.3])),initial=sum(d),rain=0,overflow=0,error=0,exchanged=0;
 if(n===384)frames.push(nodes.map(v=>d[v.id]));
 for(let i=0;i<n;i++){
  for(const r of rows){const g=geometry[r.id],p=r.climate?.annualPrecipitationMm;assert.ok(Number.isFinite(p)&&p>=0);const input=p*.001/n*.1;rain+=input*g.area;const next=d[r.id]+input;overflow+=Math.max(0,next-g.deepCapacity)*g.area;d[r.id]=Math.min(next,g.deepCapacity);}
  const z=regionalGroundStep(d,geometry,edges,1/n);d=z.depth;exchanged+=z.exchanged;
  if(n===384&&(i+1)%32===0)frames.push(nodes.map(v=>d[v.id]));
  error=Math.max(error,Math.abs(sum(d)+overflow-initial-rain));assert.ok(Object.entries(d).every(([id,v])=>Number.isFinite(v)&&v>=-1e-12&&v<=geometry[id].deepCapacity+1e-12));
 }
 const relativeError=error/Math.max(1,initial+rain);assert.ok(relativeError<1e-10);assert.ok(exchanged>0);
 results.push({n,depth:d,exchanged});console.log(JSON.stringify({n,summary,initial,rain,overflow,final:sum(d),error,relativeError,exchanged,min:Math.min(...Object.values(d)),max:Math.max(...Object.values(d))}));
}
for(let i=1;i<results.length;i++){const a=results[i-1],b=results[i];console.log(JSON.stringify({from:a.n,to:b.n,weightedDepthDifference:nodes.reduce((s,v)=>s+Math.abs(a.depth[v.id]-b.depth[v.id])*v.area,0)/nodes.reduce((s,v)=>s+v.area,0),exchangeRelativeDifference:Math.abs(a.exchanged-b.exchanged)/a.exchanged}));}

const last=results.at(-1),features=rows.map(r=>({type:'Feature',geometry:{type:'Point',coordinates:[r.lon,r.lat]},properties:{id:r.id,storageDepthM:last.depth[r.id],waterTableDepthM:geometry[r.id].surfaceElevation-geometry[r.id].base-last.depth[r.id]/geometry[r.id].yield}}));
await writeFile('regional-ground.geojson',JSON.stringify({type:'FeatureCollection',features}));
const lo=Math.min(...features.map(f=>f.properties.storageDepthM)),hi=Math.max(...features.map(f=>f.properties.storageDepthM));
const svg=features.map(f=>{const [x,y]=f.geometry.coordinates,t=(f.properties.storageDepthM-lo)/(hi-lo||1);return '<circle cx="'+((x+20)*14)+'" cy="'+((40-y)*14)+'" r="3" fill="hsl('+ (210-160*t)+',75%,45%)"><title>'+f.properties.id+' '+f.properties.storageDepthM.toFixed(5)+' m</title></circle>';}).join('');
await writeFile('regional-ground.html','<!doctype html><meta charset="utf-8"><title>Groundwater storage</title><h1>457 tiles: simulated storage depth (m)</h1><p>'+lo.toFixed(5)+' to '+hi.toFixed(5)+'; blue low, yellow high. Provisional aquifer, not observations.</p><svg viewBox="0 0 1000 800" width="100%" xmlns="http://www.w3.org/2000/svg">'+svg+'</svg>');

const coords=rows.map(r=>[r.lon,r.lat,r.id]),xs=coords.map(v=>v[0]),ys=coords.map(v=>v[1]),xmin=Math.min(...xs),ymax=Math.max(...ys),scale=740/Math.max(Math.max(...xs)-xmin,ymax-Math.min(...ys),1);
const low=Math.min(...frames.flat()),high=Math.max(...frames.flat());
const payload=JSON.stringify({coords,frames,xmin,ymax,scale,low,high}).replaceAll('<','\\u003c');
await writeFile('regional-ground-time.html',`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Civitas 水循環</title><style>body{font:16px system-ui;background:#18222d;color:#eee;margin:16px}svg{width:100%;max-height:65vh;background:#101923}input{width:100%}button{padding:12px}small{display:block}</style><h1>Civitas — 地下水の時間変化</h1><p id="label"></p><button id="play">再生</button><input id="time" type="range" min="0" max="12" value="0"><svg id="map" viewBox="0 0 800 800"></svg><p id="legend"></p><small>457タイル中心点。暫定地質・年間一定降雨による計算値。実測値ではありません。</small><script>const d=${payload};const el=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg';const dots=d.coords.map(([x,y,id])=>{const c=document.createElementNS(ns,'circle');c.setAttribute('cx',30+(x-d.xmin)*d.scale);c.setAttribute('cy',30+(d.ymax-y)*d.scale);c.setAttribute('r',5);el('map').append(c);return c});function draw(){const i=+el('time').value;el('label').textContent='経過 '+i+' か月';dots.forEach((c,j)=>{const v=d.frames[i][j];c.setAttribute('fill','hsl('+(210-160*(v-d.low)/(d.high-d.low||1))+',75%,50%)');c.onclick=()=>el('label').textContent='経過 '+i+' か月 / '+d.coords[j][2]+' / '+(v*1000).toFixed(3)+' mm'}); }el('legend').textContent='固定色尺度：青 '+(d.low*1000).toFixed(2)+' mm ～ 黄 '+(d.high*1000).toFixed(2)+' mm';el('time').oninput=draw;let timer;el('play').onclick=()=>{if(timer){clearInterval(timer);timer=null;el('play').textContent='再生'}else{el('play').textContent='停止';timer=setInterval(()=>{el('time').value=(+el('time').value+1)%13;draw()},650)}};draw();</script></html>`);
