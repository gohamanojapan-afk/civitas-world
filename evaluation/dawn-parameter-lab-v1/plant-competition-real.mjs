import {readFileSync,writeFileSync} from 'node:fs';
import {realHydroNode} from '../../engine/src/models/dawn-lab-real-hydro-node.mjs';
import {rainNetworkStep} from '../../engine/src/models/dawn-lab-rain-network.mjs';
const cp=JSON.parse(readFileSync(new URL('normal-history-y4-checkpoint.json',import.meta.url),'utf8'));
const [rate,, ,allRows,allLinks]=JSON.parse(cp.config);
// Optional local isolated-tile regression; full 457 remains the default.
const local=process.argv[17]==='nile-sample';
const ids=new Set(['hex:26948','hex:26433','hex:26701','hex:95736','hex:25515','hex:26432']);
const indices=allRows.map((r,i)=>i).filter(i=>!local||ids.has(allRows[i].id));
if(local&&indices.length!==6)throw Error('Nile sample coverage');
if(local)console.log(JSON.stringify({localTiles:indices.map(i=>allRows[i].id)}));
const rows=indices.map(i=>allRows[i]);
const links=local?[]:allLinks;
const years=Number(process.argv[2]??6), steps=Number(process.argv[3]??48);
if(!Number.isInteger(years)||years<1||!Number.isInteger(steps)||steps<12||steps%12)throw Error('experiment duration');
const tolerance=Number(process.argv[5]??0);if(!Number.isFinite(tolerance)||tolerance<0||tolerance>=1)throw Error('tolerance');
const diverse=process.argv[6]==='diverse';
const traits=diverse?[
 {name:'annual',rootDepth:.3,cost:.08,growth:2,mortality:1.5,seedRate:.002,droughtTolerance:.2},
 {name:'perennial',rootDepth:1,cost:.15,growth:1,mortality:.7,seedRate:.001,droughtTolerance:.5},
 {name:'desert-shrub',rootDepth:3,cost:.25,growth:.35,mortality:.3,seedRate:.0005,droughtTolerance:.9},
 {name:'riparian-tree',rootDepth:8,cost:.3,growth:.5,mortality:.4,seedRate:.0005,droughtTolerance:.4},
 {name:'succulent',rootDepth:.5,cost:.12,growth:.25,mortality:.2,seedRate:.0005,droughtTolerance:.95}
]:[{rootDepth:.5,cost:.1,growth:1,mortality:1,seedRate:.001,droughtTolerance:tolerance},{rootDepth:5,cost:.3,growth:1,mortality:1,seedRate:.001,droughtTolerance:tolerance}];
const seedBankEnabled=process.argv[7]==='seed-bank';
const dormancyEnabled=process.argv[8]==='dormancy';
const storageEnabled=process.argv[9]==='storage';
const basalMortality=Number(process.argv[10]??0);
if(!Number.isFinite(basalMortality)||basalMortality<0)throw Error('basal mortality');
const organicEnabled=process.argv[11]==='organic';
const humusGain=Number(process.argv[12]??0);
if(!Number.isFinite(humusGain)||humusGain<0||humusGain&&!organicEnabled)throw Error('humus gain');
const moistureMode=process.argv[13]??'end';
if(!['end','exposure'].includes(moistureMode))throw Error('moisture mode');
const nutrientEnabled=process.argv[14]==='nutrients';
if(nutrientEnabled&&!organicEnabled)throw Error('nutrients require organic');
const microbesEnabled=process.argv[15]==='microbes';
if(microbesEnabled&&(!organicEnabled||nutrientEnabled))throw Error('microbial nutrient coupling not yet implemented');
const coupledEnabled=process.argv[16]==='coupled';
if(coupledEnabled&&(!microbesEnabled||nutrientEnabled))throw Error('coupled requires microbes only');
const densities=[.2,.5,1.5,5,1];
const results={};
for(const name of ['normal','wet']){
 let s=rows.map(r=>({...realHydroNode(r,{depth:3}),capillary:{reach:3,rate,bands:r.bands},capillaryMaxStep:1/1536,plantGuilds:traits.map(p=>({...p,cover:.6/traits.length,basalMortality,...(storageEnabled?{bodyWater:0,waterCapacity:p.name==='succulent'?40:2}:{}),...(dormancyEnabled?{activity:1,dormancyThreshold:.2,minimumActivity:p.name==='annual'?.5:.05,activityRate:12}:{}),...(seedBankEnabled?{seedBank:.12,seedDecay:p.name==='annual'?.08:.15,seedProduction:p.name==='annual'?2:.3,germinationRate:2,germinationThreshold:.2}:{})}))}));
 if(organicEnabled)s=s.map(x=>{const plantGuilds=x.plantGuilds.map((p,i)=>({...p,carbonDensity:densities[i]}));return {...x,...(humusGain?{humusWater:{maxGain:humusGain,halfSaturation:1}}:{}),plantGuilds,organicParams:{moistureMode},organic:{live:plantGuilds.reduce((a,p)=>a+p.cover*p.carbonDensity,0),detritus:0,humus:0,...(microbesEnabled?{microbes:.005}:{})}};});
 if(nutrientEnabled)s=s.map(x=>({...x,nutrients:{N:{live:x.organic.live*.025,organic:0,mineral:.01},P:{live:x.organic.live*.002,organic:0,mineral:.001}}}));
 if(coupledEnabled)s=s.map(x=>({...x,coupledNutrients:{plant:x.organic.live,microbes:x.organic.microbes,detritus:{C:0,N:0,P:0},humus:{C:0,N:0,P:0},mineral:{N:.0001,P:.00001}}}));
 const coupledStock=(xs,k)=>xs.reduce((a,x)=>{const c=x.coupledNutrients;return a+(c.plant*(k==='N'?.025:.002)+c.microbes*(k==='N'?.1:.01)+c.detritus[k]+c.humus[k]+c.mineral[k])*x.landArea*1e6;},0);
 const coupledInitial=coupledEnabled?Object.fromEntries(['N','P'].map(k=>[k,coupledStock(s,k)])):null;
 const nutrientStock=(xs,k)=>xs.reduce((a,x)=>a+Object.values(x.nutrients[k]).reduce((b,v)=>b+v,0)*x.landArea*1e6,0);
 const nutrientInitial=nutrientEnabled?Object.fromEntries(['N','P'].map(k=>[k,nutrientStock(s,k)])):null;
 let nutrientError=0;
 const carbonStock=xs=>xs.reduce((a,x)=>a+(x.organic?x.organic.live+x.organic.detritus+x.organic.humus+(x.organic.microbes??0):0)*x.landArea*1e6,0);
 let carbonBalance=carbonStock(s),carbonError=0;
 const edges=links.map(x=>({...x,interfaceSill:Math.max(s[x.i].base,s[x.j].base)+5,k:100*365*30*Math.sqrt((rows[x.i].areaKm2+rows[x.j].areaKm2)/2)/x.distanceKm}));
 const stock=xs=>xs.reduce((a,x)=>a+x.ground+x.lake+x.pending+(x.soil.surface+x.soil.soil+(x.plantGuilds??[]).reduce((a,p)=>a+(p.bodyWater??0),0))*x.landArea*1000,0);
 const initial=stock(s);let balance=initial,err=0;const annual=[];
 for(let t=0;t<steps*years;t++){
  s.forEach((x,i)=>x.rain=rows[i].monthlyPrecipitationMm[Math.floor((t%steps)/(steps/12))]*12*(name==='wet'&&t<steps?10:1));
  const z=rainNetworkStep(s,edges,1/steps);s=z.state;balance+=z.rain-z.evap-z.et-z.landEvap-z.outlet;err=Math.max(err,Math.abs(balance-stock(s)));
  if(organicEnabled){carbonBalance+=s.reduce((a,x)=>a+(x.organicObservation.assimilation-x.organicObservation.respiration)*x.landArea*1e6,0);carbonError=Math.max(carbonError,Math.abs(carbonBalance-carbonStock(s)));if(carbonError>Math.max(.01,Math.abs(carbonBalance)*1e-10))throw Error('carbon budget');}
  if(nutrientEnabled)for(const k of ['N','P']){const e=Math.abs(nutrientStock(s,k)-nutrientInitial[k]);nutrientError=Math.max(nutrientError,e);if(e>Math.max(.001,nutrientInitial[k]*1e-10))throw Error('nutrient budget');}
  if(coupledEnabled)for(const k of ['N','P']){const e=Math.abs(coupledStock(s,k)-coupledInitial[k]);nutrientError=Math.max(nutrientError,e);if(e>Math.max(.001,coupledInitial[k]*1e-10))throw Error('coupled budget');}
  if(err>.1||s.some(x=>!Number.isFinite(x.ground)||x.ground<0||x.soil.soil<0||x.plantGuilds.some(p=>!Number.isFinite(p.cover)||p.cover<0)||x.plantGuilds.reduce((a,p)=>a+p.cover,0)>1+1e-12))throw Error('budget or cover');
  if((t+1)%steps===0){const area=s.reduce((a,x)=>a+x.landArea,0);annual.push({year:(t+1)/steps,ground:s.reduce((a,x)=>a+x.ground,0),cover:traits.map((_,j)=>s.reduce((a,x)=>a+x.landArea*x.plantGuilds[j].cover,0)/area),err,carbonError,nutrientError,...(nutrientEnabled?{nutrients:Object.fromEntries(['N','P'].map(k=>[k,Object.fromEntries(['live','organic','mineral'].map(p=>[p,s.reduce((a,x)=>a+x.nutrients[k][p]*x.landArea*1e6,0)]))]))}:{}),capacity:s.reduce((a,x)=>a+x.landArea*(x.effectiveCapacity??x.soilParams.capacity??100),0)/area,...(organicEnabled?{carbon:Object.fromEntries((microbesEnabled?['live','detritus','humus','microbes']:['live','detritus','humus']).map(k=>[k,s.reduce((a,x)=>a+x.organic[k]*x.landArea*1e6,0)]))}:{}),bodyWater:s.reduce((a,x)=>a+x.landArea*1000*x.plantGuilds.reduce((b,p)=>b+(p.bodyWater??0),0),0),tiles:s.map(x=>({id:x.id,ground:x.ground,soil:x.soil.soil,...(organicEnabled?{organic:x.organic,...(coupledEnabled?{coupledNutrients:x.coupledNutrients}:{})}:{}),cover:x.plantGuilds.map(p=>p.cover),...(storageEnabled?{bodyWater:x.plantGuilds.map(p=>p.bodyWater)}:{}),...(dormancyEnabled?{activity:x.plantGuilds.map(p=>p.activity)}:{}),...(seedBankEnabled?{seedBank:x.plantGuilds.map(p=>p.seedBank)}:{})}))});}
 }
 results[name]=annual;
}
writeFileSync(process.argv[4]??'plant-competition-real.json',JSON.stringify(results));
console.log(JSON.stringify(Object.fromEntries(Object.entries(results).map(([k,v])=>[k,v.map(({tiles,...r})=>r)])),null,2));
