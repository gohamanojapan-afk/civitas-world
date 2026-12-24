import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs';
const global=JSON.parse(await readFile('global-validation-sample.json','utf8')).rows;
const localIds=['hex:26948','hex:26433','hex:26701','hex:95736','hex:25515','hex:26432'];
const geo=await loadFixedScenarioGeography();
const local=localIds.map(id=>{const t=geo.earth.tiles.find(t=>t.id===id);assert.ok(t,id);return {id,lat:t.lat,lon:t.lon,areaKm2:t.areaKm2,landFraction:geo.runtime.tile(id).surfaceFractions.landFraction,region:'nile-local',role:'primary'};});
assert.equal(global.length,24);assert.equal(global.filter(x=>x.role==='holdout').length,6);
const rows=[...local,...global].map(({id,lat,lon,areaKm2,landFraction,region,role})=>({id,lat,lon,areaKm2,landFraction,region,role}));
const geometry=rows.filter((r,i)=>rows.findIndex(x=>x.id===r.id)===i).map(r=>({id:r.id,ring:geo.earth.tiles.find(t=>t.id===r.id).ring,landFraction:r.landFraction,role:r.role}));
await writeFile('vegetation-observation-geometry.json',JSON.stringify(geometry));
const metrics={agb:{unit:'kg C/m2',scope:'aboveground woody vegetation',convert:v=>v*.1*.47},npp:{unit:'kg C/m2/year',scope:'annual net primary production',convert:v=>v},lai:{unit:'m2/m2',scope:'annual day-weighted mean LAI',convert:v=>v},cover:{unit:'fraction',scope:'tree plus non-tree vegetation cover',convert:v=>v/100}};
const normalize=(metric,v)=>{assert.ok(Number.isFinite(v)&&(metric==='npp'||v>=0));if(metric==='cover')assert.ok(v<=100);return metrics[metric].convert(v);};
assert.ok(Math.abs(normalize('agb',100)-4.7)<1e-12);assert.equal(normalize('cover',25),.25);
const input=process.argv[2]?JSON.parse(await readFile(process.argv[2],'utf8')):[];
const model=process.argv[3]?JSON.parse(await readFile(process.argv[3],'utf8')):[];
const out=rows.map(row=>({...row,metrics:Object.fromEntries(Object.entries(metrics).map(([key,m])=>{
 const o=input.find(x=>x.id===row.id&&x.metric===key&&x.year===2020);
 const p=model.find(x=>x.id===row.id&&x.metric===key&&x.year===2020);
 if(o){assert.ok(o.source&&o.version&&o.scope===m.scope&&o.areaBasis==='land'&&o.method==='polygon-area-weighted');assert.ok(o.validFraction>=0&&o.validFraction<=1);}
 const observed=o&&o.validFraction>=.8?normalize(key,o.value):null;
 const predicted=p&&p.unit===m.unit&&p.scope===m.scope&&p.areaBasis==='land'&&Number.isFinite(p.value)&&(key==='npp'||p.value>=0)?p.value:null;
 return [key,{unit:m.unit,scope:m.scope,observed,predicted,validFraction:o?.validFraction??null,source:o?.source??null,status:observed===null?'missing-or-low-coverage':predicted===null?'model-not-comparable':'compared',bias:observed!==null&&predicted!==null?predicted-observed:null}];
}))}));
await writeFile('vegetation-observation-targets.json',JSON.stringify({year:2020,rows},null,2));
await writeFile('vegetation-observation-comparison.json',JSON.stringify({year:2020,rows:out},null,2));
console.log(JSON.stringify({memberships:rows.length,unique:new Set(rows.map(r=>r.id)).size,holdout:rows.filter(r=>r.role==='holdout').length,observed:out.flatMap(r=>Object.values(r.metrics)).filter(m=>m.observed!==null).length,compared:out.flatMap(r=>Object.values(r.metrics)).filter(m=>m.status==='compared').length}));
