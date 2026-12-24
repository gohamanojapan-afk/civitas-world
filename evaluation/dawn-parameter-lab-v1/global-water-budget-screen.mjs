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
import {rootWaterStep} from '../../engine/src/models/dawn-lab-root-water.mjs';
import {strategyCompetitionStep} from '../../engine/src/models/dawn-lab-plant-strategy-competition.mjs';
import {necromassStep} from '../../engine/src/models/dawn-lab-microbial-necromass.mjs';
import {autonomousSurvivalStep} from '../../engine/src/models/dawn-lab-microbial-autonomous-survival.mjs';
const area=nodes.reduce((a,v)=>a+v.area,0);
const names=['decomposer','ammonia','nitrite','denitrifier','fixer','solubilizer'],frames=[];
const total=s=>{const p=s.plants.p,r=s.resources,b=Object.values(s.guilds).reduce((a,g)=>a+g.active+g.dormant,0);return [p.carbon+p.reserveC+(p.rootC??0)+(p.supportC??0)+r.co2+r.labileC+b+s.deadC,p.nitrogen+r.n2+r.ammonium+r.nitrite+r.nitrate+b*.1+s.deadN,p.phosphorus+r.phosphate+b*.01+s.deadP]};

import {habitatTransport} from '../../engine/src/models/dawn-lab-microbial-habitat-transport.mjs';
const cases=['deepWetLowMetabolismDormancyMobile'];
const climates=['freeze','energy','energySoil','energySoilDemand','energySoilMaintenance','energySoilCombined','energySoilTurnover'];
const soilMode=m=>m.startsWith('energySoil');
const test={resources:{labileC:1,ammonium:1,nitrite:0,nitrate:0,phosphate:1},guilds:{decomposer:{active:1,dormant:0}}};
const empty={resources:{labileC:0,ammonium:0,nitrite:0,nitrate:0,phosphate:0},guilds:{decomposer:{active:0,dormant:0}}};
const check=habitatTransport(empty,test,{up:.1,down:0,surfaceWater:.1,deepWater:.2,mobile:.2});
assert.ok(Math.abs(check.surface.guilds.decomposer.active-.1)<1e-12);
assert.equal(check.surface.resources.labileC,.5);
assert.equal(check.surface.guilds.decomposer.active+check.deep.guilds.decomposer.active,1);

const sample=[...rows].sort((a,b)=>a.climate.annualPrecipitationMm-b.climate.annualPrecipitationMm);
const selection=JSON.parse(await readFile('global-validation-sample.json','utf8'));
const chosen=selection.rows.filter(r=>Number.isFinite(r.climate?.annualPrecipitationMm)&&Number.isFinite(r.terrain?.elevationM));
assert.equal(chosen.length,24);assert.equal(chosen.filter(r=>r.role==='holdout').length,6);
for(const r of chosen)geometry[r.id]={area:r.areaKm2*r.landFraction*1e6,base:r.terrain.elevationM-30,surfaceElevation:r.terrain.elevationM,yield:.1,deepCapacity:3,conductivity:1000};
const stock=()=>({plants:{p:{carbon:.01,reserveC:.002,rootC:.004,nitrogen:.0005,phosphorus:.00005}},guilds:Object.fromEntries(names.map(k=>[k,{active:.001,dormant:0}])),deadC:.03,deadN:.003,deadP:.0003,resources:{n2:1,oxygen:.003,labileC:.01,ammonium:.001,nitrite:0,nitrate:.001,phosphate:.003,co2:1}});
const biomass=s=>Object.values(s.guilds).reduce((a,g)=>a+g.active+g.dormant,0);
const split=(s,f)=>({plants:Object.fromEntries(Object.entries(s.plants).map(([k,p])=>[k,Object.fromEntries(Object.entries(p).map(([a,v])=>[a,v*f]))])),guilds:Object.fromEntries(Object.entries(s.guilds).map(([k,g])=>[k,{active:g.active*f,dormant:g.dormant*f}])),deadC:s.deadC*f,deadN:s.deadN*f,deadP:s.deadP*f,resources:Object.fromEntries(Object.entries(s.resources).map(([k,v])=>[k,v*f]))});
for(const n of [192,384])for(const r of chosen)for(const mode of cases)for(const climateMode of climates){
 const dt=1/n,g=geometry[r.id],deep=mode.startsWith('deep'),base=stock();
 if(mode==='moreN'){base.resources.ammonium+=.003;base.resources.n2-=.003;}if(mode==='moreP'){base.resources.phosphate+=base.deadP;base.deadP=0;}if(mode==='moreC'){base.resources.labileC+=.01;base.deadC-=.01;}let s={...split(base,deep?.8:1),water:{surface:.02,deep:.3,runoff:0,vapor:0}},sub=deep?split(base,.2):null;
 // All plants remain at surface; only microbial and chemical inventories are partitioned.
 if(deep){s.plants=base.plants;sub.plants={p:Object.fromEntries(Object.keys(base.plants.p).map(k=>[k,0]))};}
 const totals=()=>total(s).map((v,k)=>v+(sub?total(sub)[k]:0)),initial=totals();let rain=0,err=0,werr=0,downC=0,upC=0,snow=0,ice=0,frozenSteps=0,temperature=20,evap=0,uptake=0,deepUptake=0,infiltration=0,capillary=0,assimilationTotal=0,respirationTotal=0,originalDemand=0,plantGrowth=0,plantLitter=0,unpaidMaintenance=0;
 const soil=r.soil?.soil??{},validSoil=Number.isFinite(soil.sandPercent)&&Number.isFinite(soil.clayPercent);
 const capacity=soilMode(climateMode)&&validSoil?.1*Math.max(.4,Math.min(1.5,1.2-.01*soil.sandPercent+.005*soil.clayPercent)):.1;
 const drainage=soilMode(climateMode)&&validSoil?Math.max(.5,Math.min(4,.5+.04*soil.sandPercent)):1;
 const flux={released:0,death:0,growth:0,maintenance:0,unmet:0,moisture:0,dormant:0,ammonium:0,phosphate:0,labile:0};
 function biology(x,moisture,below=false){
  const bioDt=dt*(climateMode==='thermal'||climateMode!=='uniform'?Math.min(3,Math.pow(2,((below?r.climate.annualTemperatureC:temperature)-20)/10)):1);
  let h;try{h=necromassStep(x,{dt:bioDt,moisture,rate:mode==='fastHydrolysis'?80:20});}catch(e){console.error(JSON.stringify({id:r.id,n,climateMode,below,bioDt,moisture,deadC:x.deadC,deadN:x.deadN,deadP:x.deadP,resources:x.resources,guilds:x.guilds}));throw e;}
  const m=autonomousSurvivalStep(h.state,{dt:bioDt,...((mode==='slowMaintenance'||(below&&mode.includes('LowMetabolism')))?{activeMaintenance:.005,dormantMaintenance:.00025}:{}),...(mode==='slowMortality'?{activeMortality:.0125,dormantMortality:.00125,starvationMortality:.5}:{}),...(mode==='noDormancy'?{enterRate:0}:{} ),...((mode==='dryDormancy'||mode.includes('Dormancy'))?{environmentStress:1-moisture}:{})});
  const y=strategyCompetitionStep(m.state,{dt:bioDt,maintenance:m.maintenance,moisture,scaleBids:true}).state;
  flux.released+=h.released.C;flux.death+=Object.values(m.deadByGuild).reduce((a,v)=>a+v,0);flux.growth+=biomass(y)-biomass(m.state);
  for(const a of m.maintenance){flux.maintenance+=a.supplied;flux.unmet+=a.unmet;}
  flux.moisture+=moisture*dt;flux.dormant+=Object.values(y.guilds).reduce((a,v)=>a+v.dormant,0)*dt;flux.ammonium+=y.resources.ammonium*dt;flux.phosphate+=y.resources.phosphate*dt;flux.labile+=y.resources.labileC*dt;
  return y;
 }
 for(let i=0;i<3*n;i++){
  const month=Math.floor((i%n)*12/n);
  temperature=r.climate.monthlyTemperatureC[month];
  const precip=(climateMode==='uniform'?r.climate.annualPrecipitationMm:r.climate.monthlyPrecipitationMm[month]*12)*.001*dt;
  rain+=precip;let input=precip;
  if(climateMode!=='uniform'){
   if(temperature<0){snow+=input;input=0;const f=s.water.surface*(1-Math.exp(-Math.abs(temperature)*dt));s.water.surface-=f;ice+=f;frozenSteps++;}
   else {const melt=Math.min(snow,.003*temperature*365*dt);snow-=melt;input+=melt;const thaw=ice*(1-Math.exp(-temperature*dt));ice-=thaw;s.water.surface+=thaw;}
  }
  const phi=r.lat*Math.PI/180,delta=.409*Math.sin(2*Math.PI*(month*30.4375+15-81)/365),ws=Math.acos(Math.max(-1,Math.min(1,-Math.tan(phi)*Math.tan(delta))));
  const ra=Math.max(0,37.6*(ws*Math.sin(phi)*Math.sin(delta)+Math.cos(phi)*Math.cos(delta)*Math.sin(ws)));
  const factor=climateMode==='freeze'?1:Math.max(.05,Math.min(4,ra/25*Math.max(0,temperature+5)/25));
  const before=s.water;const z=rootWaterStep(s,{dt,rain:input,traits:{p:{rootTarget:.4}},surfaceCapacity:capacity,deepCapacity:g.deepCapacity,percolation:drainage,demandRate:4,evaporationRate:.5*factor,energyRate:2*factor,transmission:.7,simultaneous:true,infiltrationMode:'bounded',hydrology:{...g,capillaryRate:.1,capillaryLength:.5}});
  evap+=z.evaporation;uptake+=z.used;deepUptake+=z.deepUsed;infiltration+=z.infiltration;capillary+=z.capillary;
  s=z.state;const p=s.plants.p;const demand=4*p.carbon*dt;originalDemand+=demand;const actualMoisture=demand?Math.min(1,z.used/demand):0;const demandMode=['energySoilDemand','energySoilCombined','energySoilTurnover'].includes(climateMode);const assimilation=Math.min(s.resources.co2,p.carbon*.8*dt*(demandMode?actualMoisture:z.moisture.p)*(climateMode==='thermal'||climateMode!=='uniform'?Math.max(0,Math.min(1,temperature/20)):1));s.resources={...s.resources,co2:s.resources.co2-assimilation,oxygen:.003};p.reserveC+=assimilation;assimilationTotal+=assimilation;
  if(['energySoilMaintenance','energySoilCombined','energySoilTurnover'].includes(climateMode)){
   // Provisional annual maintenance rate, common across all regions; carbon returned to CO2.
   const need=.2*(p.carbon+(p.rootC??0)+(p.supportC??0))*dt*Math.min(3,Math.pow(2,(temperature-20)/10));
   const paid=Math.min(p.reserveC,need);p.reserveC-=paid;s.resources.co2+=paid;respirationTotal+=paid;unpaidMaintenance+=need-paid;
   if(climateMode==='energySoilTurnover'){
    // Common provisional allocation and turnover; no regional targets.
    const structural=p.carbon+(p.rootC??0)+(p.supportC??0);
    const lossFraction=-Math.expm1(-(.15+2*(need?1-paid/need:0))*dt);
    const loss=structural*lossFraction;
    for(const k of ['carbon','rootC','supportC','nitrogen','phosphorus']){const v=(p[k]??0)*lossFraction;p[k]=(p[k]??0)-v;if(k==='nitrogen')s.deadN+=v;else if(k==='phosphorus')s.deadP+=v;else s.deadC+=v;}
    plantLitter+=loss;
    const growth=Math.min(p.reserveC*.5*dt,s.resources.ammonium/.05,s.resources.phosphate/.005);
    const nUsed=Math.min(s.resources.ammonium,growth*.05),pUsed=Math.min(s.resources.phosphate,growth*.005);
    p.reserveC-=growth;p.carbon+=growth;p.nitrogen+=nUsed;p.phosphorus+=pUsed;s.resources.ammonium-=nUsed;s.resources.phosphate-=pUsed;plantGrowth+=growth;
   }
  }
  const moisture=mode==='wetActivity'?1:Math.min(1,(mode==='postWater'?s.water.surface:z.preUptakeSurface)/.05);
  if(sub&&(mode.endsWith('Solute')||mode.endsWith('Mobile'))){
   const t=habitatTransport(s,sub,{down:z.infiltration,up:z.capillary,surfaceWater:before.surface+input,deepWater:before.deep+z.infiltration,mobile:mode.endsWith('Mobile')?.1:0});
   s=t.surface;sub=t.deep;downC+=t.downC;upC+=t.upC;
  }
  s=biology(s,moisture);
  if(sub){sub.resources.oxygen=.0003;sub=biology(sub,mode.includes('Wet')?(s.water.deep>0?1:0):Math.min(1,s.water.deep/g.deepCapacity),true);}
  err=Math.max(err,...totals().map((v,k)=>Math.abs(v-initial[k])));werr=Math.max(werr,Math.abs(Object.values(s.water).reduce((a,v)=>a+v,0) +snow+ice-.32-rain));
 }
 assert.ok(err<1e-10&&werr<1e-10);console.log(JSON.stringify({n,region:r.region,role:r.role,climateMode,id:r.id,rain:r.climate.annualPrecipitationMm,mode,biomass:biomass(s)+(sub?biomass(sub):0),deep:sub?biomass(sub):0,litter:s.deadC+(sub?.deadC??0),flux,err,werr,downC,upC,snow,ice,frozenSteps,water:s.water,evap,uptake,deepUptake,infiltration,capillary,validSoil,soil,capacity,drainage,precipTotal:rain,assimilationTotal,respirationTotal,originalDemand,plantGrowth,plantLitter,unpaidMaintenance,plant:s.plants.p.carbon+s.plants.p.reserveC+(s.plants.p.rootC??0)+(s.plants.p.supportC??0)}));
}
