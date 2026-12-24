import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {loadFixedScenarioGeography} from '../../controller/prototype-simulation.mjs';
const geo=await loadFixedScenarioGeography();
const regions=[
 ['nile-sahara','development',23,30],['nile-valley','development',25.69,32.64],['amazon','development',-3.1,-60],['serengeti','development',-2.33,34.83],['ganges','development',25.3,83],['rhine','development',50.1,7.6],['siberia','holdout',60,100],['australia','holdout',-24,133]];
const rad=Math.PI/180;
const dist=(t,lat,lon)=>6371*2*Math.asin(Math.sqrt(Math.min(1,Math.sin((t.lat-lat)*rad/2)**2+Math.cos(t.lat*rad)*Math.cos(lat*rad)*Math.sin((t.lon-lon)*rad/2)**2)));
const rows=[],used=new Set();
for(const [region,role,lat,lon] of regions){
 const candidates=geo.earth.tiles.map(t=>({t,d:dist(t,lat,lon)})).filter(x=>x.d<=300).sort((a,b)=>a.d-b.d||String(a.t.id).localeCompare(String(b.t.id)));
 let count=0;
 for(const {t,d} of candidates){
  const q=geo.runtime.tile(t.id),land=q.surfaceFractions?.landFraction;
  if(!(land>.5)||used.has(t.id))continue;
  const row={region,role,id:t.id,lat:t.lat,lon:t.lon,distanceKm:d,areaKm2:t.areaKm2,landFraction:land,climate:q.climate??null,terrain:q.landTerrain??null,hydrography:q.hydrography??null,basin:q.basin??null,soil:q.soil??null,availableKeys:Object.keys(q)};
  rows.push(row);used.add(t.id);if(++count===3)break;
 }
 console.log(JSON.stringify({region,role,count,rows:rows.filter(x=>x.region===region)}));
}
const coverage=Object.fromEntries(Object.entries({rain:x=>Number.isFinite(x.climate?.annualPrecipitationMm),elevation:x=>Number.isFinite(x.terrain?.elevationM),soil:x=>x.soil!=null,hydrography:x=>x.hydrography!=null,basin:x=>x.basin!=null}).map(([k,f])=>[k,rows.filter(f).length]));
await writeFile('global-validation-sample.json',JSON.stringify({source:geo.earth.source,regions,rows,coverage},null,2));
console.log(JSON.stringify({globalTiles:geo.earth.tiles.length,selected:rows.length,coverage}));
assert.equal(rows.length,24,'three land tiles per region within 300 km');
