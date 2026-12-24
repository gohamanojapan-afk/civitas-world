import {oxygenMicrobialStep} from './dawn-lab-oxygen-microbial-bridge.mjs';
import {simultaneousMicrobialStep} from './dawn-lab-microbial-simultaneous.mjs';
import {phosphorusStep} from './dawn-lab-phosphorus.mjs';
import {phosphorusSolubilizationStep} from './dawn-lab-phosphorus-solubilization.mjs';
import {nitrogenFixationStep} from './dawn-lab-nitrogen-fixation.mjs';
import {rootCarbonStep} from './dawn-lab-root-carbon.mjs';
import {microbialCommunityStep} from './dawn-lab-microbial-community.mjs';
import {aqueousGasStep} from './dawn-lab-aqueous-gas.mjs';
import {dissolvedGasStep,gasWaterRatio} from './dawn-lab-dissolved-gas.mjs';
import {soilGasStep,displacePoreGas} from './dawn-lab-soil-gas.mjs';
import {poolNames} from './dawn-lab-organic-pools.mjs';
const cMass=12.011/44.0095,oPerC=31.9988/12.011;
// Single 1 m2 column. Air and soil gas kg; biotic stocks kg elemental / m2.
// Photosynthesis/plant maintenance use aboveground air; microbes use soil gas.
export function atmosphereCommunityStep(s,{dt,assimilation,geometry,exudateFraction=.2,exchange=true,fixation=true,phosphorusOptions={},simultaneous=false,plantCompetition=false,poreDisplacement=false,aqueous=false,concentrationKinetics=false,coupledFloodOxygen=false,coupledPoreOxygen=false,coupledThreeOxygen=false}){
 if(geometry.area!==1)throw RangeError('unit column required');
 const totals=x=>{const b=Object.values(x.bio.biomass).reduce((a,v)=>a+v,0),p=k=>poolNames.reduce((a,q)=>a+x.bio.pools[q][k],0);return {C:x.bio.plant+x.bio.reserve+b+p('C')+(x.air.CO2+x.soil.CO2+(x.waterGas?.CO2??0))*cMass,N:x.bio.plant*.025+b*.1+p('N')+x.bio.ammonium+x.bio.nitrite+x.bio.nitrate+x.air.N2+x.soil.N2+(x.waterGas?.N2??0),P:x.bio.plant*.002+b*.01+p('P')+x.bio.phosphate+(x.phosphorus?.mineral??0)+(x.phosphorus?.sorbed??0)};};
 const before=totals(s),b=s.bio;
 let air={...s.air},soil={...s.soil},waterGas={...(s.waterGas??{N2:0,O2:0,CO2:0,Ar:0})};
 if(aqueous&&(!poreDisplacement||!simultaneous))throw RangeError('aqueous requires simultaneous and displacement');
 if(!aqueous&&s.waterGas)throw RangeError('cannot discard dissolved inventory');
 if((coupledFloodOxygen||coupledPoreOxygen||coupledThreeOxygen)&&!aqueous)throw RangeError('coupled flood oxygen requires aqueous mode');
 const poreVolume=geometry.area*geometry.depth*geometry.porosity*(1-geometry.saturation);
 const waterVolume=geometry.area*geometry.depth*geometry.porosity*geometry.saturation;
 if(aqueous&&waterVolume===0){for(const k of Object.keys(waterGas)){soil[k]+=waterGas[k];waterGas[k]=0;}}
 if(poreDisplacement){const d=displacePoreGas(air,soil,s.poreVolume??poreVolume,poreVolume);air=d.atmosphere;soil=d.soil;}
 if(plantCompetition&&!simultaneous)throw RangeError('plant competition requires simultaneous mode');
 const root=rootCarbonStep({plant:b.plant,reserve:b.reserve,atmosphericC:air.CO2*cMass,labileC:b.pools.labile.C,ammonium:plantCompetition?0:b.ammonium,nitrate:plantCompetition?0:b.nitrate,phosphate:plantCompetition?0:b.phosphate},{dt,assimilation,exudateFraction,oxygenBudget:air.O2});
 const p=root.state;
 air.CO2=p.atmosphericC/cMass;air.O2=Math.max(0,air.O2+(root.fixed-root.maintenance)*oPerC);
 const pools=Object.fromEntries(poolNames.map(k=>[k,{...b.pools[k]}]));
 pools.labile.C=p.labileC;
 const demand=root.maintenance+root.unmetMaintenance;
 const mortality=-Math.expm1(-(.05+(demand?root.unmetMaintenance/demand:0))*dt);
 const death=p.plant*mortality,reserveDeath=p.reserve*mortality;
 pools.structural.C+=death;pools.structural.N+=death*.025;pools.structural.P+=death*.002;pools.labile.C+=reserveDeath;
 const threeCoupled=coupledThreeOxygen&&exchange&&poreVolume>0&&waterVolume>0;
 const soilExchange=()=>{if(exchange){const z=soilGasStep(air,[soil],[geometry],{dt:dt/2});if(threeCoupled){const A=air.O2,G=soil.O2;air={...z.atmosphere,O2:A};soil={...z.locals[0],O2:G};}else{air=z.atmosphere;soil=z.locals[0];}}};
 soilExchange();
 const floodCoupled=coupledFloodOxygen&&exchange&&poreVolume===0&&waterVolume>0;
 const poreCoupled=(coupledPoreOxygen||threeCoupled)&&poreVolume>0&&waterVolume>0;
 let floodRates;
 const aqueousExchange=()=>{if(!aqueous||!waterVolume)return;
 if(exchange&&poreVolume===0){const z=aqueousGasStep(air,[waterGas],[geometry],{dt:dt/2});if(floodCoupled){const d=z.diagnostics[0];const rate=-Math.log1p(-d.fraction.O2)/(dt/2);floodRates={a:air.O2?rate*d.target.O2/air.O2:0,b:rate};const oldAir=air.O2,oldWater=waterGas.O2;air={...z.atmosphere,O2:oldAir};waterGas={...z.locals[0],O2:oldWater};}else{air=z.atmosphere;waterGas=z.locals[0];}}
 if(poreVolume>0){const z=dissolvedGasStep(soil,waterGas,{gasVolume:poreVolume,waterVolume,dt:dt/2});if(poreCoupled){const oldSoil=soil.O2,oldWater=waterGas.O2;soil={...z.gas,O2:oldSoil};waterGas={...z.water,O2:oldWater};}else{soil=z.gas;waterGas=z.water;}}
 };
 aqueousExchange();
 const metabolicGas=aqueous&&waterVolume>0?waterGas:soil;
 // Reference gas volume 0.0675 m3/m2 preserves legacy half-saturated gas thresholds.
 const oxygenActivity=concentrationKinetics&&aqueous&&waterVolume>0?waterGas.O2/waterVolume/gasWaterRatio.O2*.0675:metabolicGas.O2;
 let co2,oxygen,atmosphere,bio,phosphorus=s.phosphorus?{...s.phosphorus}:undefined,weathered=0,mobilized=0,fixed=0,micro;
 if(simultaneous){
  let phosphate=plantCompetition?b.phosphate:p.phosphate;
  if(phosphorus){const z=phosphorusStep({...phosphorus,dissolved:phosphate,organic:0},{...phosphorusOptions,dt,moisture:geometry.saturation,solubilization:0});phosphorus={mineral:z.state.mineral,sorbed:z.state.sorbed};phosphate=z.state.dissolved;weathered=z.flux.weathered;}
  const microbialInput={...b,plant:p.plant-death,reserve:p.reserve-reserveDeath,pools,ammonium:plantCompetition?b.ammonium:p.ammonium,nitrate:plantCompetition?b.nitrate:p.nitrate,phosphate,co2:metabolicGas.CO2*cMass,oxygen:metabolicGas.O2,atmosphere:metabolicGas.N2,phosphorus};
  const microbialOptions={dt,moisture:geometry.saturation,fixation,oxygenActivity,plantGrowthDemand:plantCompetition?Math.min(p.reserve-reserveDeath,Math.max(0,root.fixed-Math.min(root.fixed,root.maintenance))*(.9-exudateFraction)):0};
  if(floodCoupled){micro=oxygenMicrobialStep(microbialInput,air.O2,{...microbialOptions,...floodRates,half:.001*waterVolume*gasWaterRatio.O2/.0675});air.O2=micro.supply;}else if(threeCoupled){const ratio=gasWaterRatio.O2*waterVolume,fraction=ratio/(poreVolume+ratio),porosity=geometry.porosity,airPorosity=porosity*(1-geometry.saturation);const rate=2e-5*airPorosity**(10/3)/porosity**2*geometry.area/(geometry.depth*poreVolume)*31557600;const diag=soilGasStep(air,[soil],[geometry],{dt:dt/2}).diagnostics[0];micro=oxygenMicrobialStep(microbialInput,air.O2,{...microbialOptions,pore:soil.O2,a:air.O2?rate*diag.target.O2/air.O2:0,b:rate,c:365*fraction,d:365*(1-fraction),half:.001*ratio/.0675});air.O2=micro.supply;soil.O2=micro.pore;}else if(poreCoupled){const ratio=gasWaterRatio.O2*waterVolume;const fraction=ratio/(poreVolume+ratio);micro=oxygenMicrobialStep(microbialInput,soil.O2,{...microbialOptions,a:365*fraction,b:365*(1-fraction),half:.001*ratio/.0675});soil.O2=micro.supply;}else micro=simultaneousMicrobialStep(microbialInput,microbialOptions);
  ({co2,oxygen,atmosphere,phosphorus,...bio}=micro.state);fixed=micro.flux.fixation;mobilized=micro.flux.mobilized;if(plantCompetition){bio.plant+=micro.plantGrowth;bio.reserve-=micro.plantGrowth;}
 }else{
 micro=microbialCommunityStep({...b,plant:p.plant-death,reserve:p.reserve-reserveDeath,pools,ammonium:p.ammonium,nitrate:p.nitrate,phosphate:p.phosphate,co2:metabolicGas.CO2*cMass,oxygen:metabolicGas.O2,atmosphere:metabolicGas.N2},{dt,moisture:geometry.saturation});
 ({co2,oxygen,atmosphere,...bio}=micro.state);

 if(fixation&&bio.biomass.fixer!==undefined){
  const l=bio.pools.labile;
  const z=nitrogenFixationStep({n2:atmosphere,labileC:l.C,co2,oxygen,ammonium:bio.ammonium,phosphate:bio.phosphate,biomass:bio.biomass.fixer,deadC:0,deadN:0,deadP:0},{dt,moisture:geometry.saturation});
  const q=z.state;fixed=z.fixed;
  // Carbon-only uptake represents selective consumption of labile carbohydrates.
  l.C=q.labileC+q.deadC;l.N+=q.deadN;l.P+=q.deadP;
  bio.biomass.fixer=q.biomass;bio.ammonium=q.ammonium;bio.phosphate=q.phosphate;
  co2=q.co2;oxygen=q.oxygen;atmosphere=q.n2;
 }

 if(phosphorus){
  const z=phosphorusStep({...phosphorus,dissolved:bio.phosphate,organic:0},{...phosphorusOptions,dt,moisture:geometry.saturation,solubilization:0});
  phosphorus={mineral:z.state.mineral,sorbed:z.state.sorbed};bio.phosphate=z.state.dissolved;weathered=z.flux.weathered;
  if(bio.biomass.solubilizer!==undefined){
   const l=bio.pools.labile;
   const q=phosphorusSolubilizationStep({...phosphorus,dissolved:bio.phosphate,labileC:l.C,co2,oxygen,ammonium:bio.ammonium,biomass:bio.biomass.solubilizer,deadC:0,deadN:0,deadP:0},{dt,moisture:geometry.saturation});
   const v=q.state;mobilized=q.mobilized;phosphorus={mineral:v.mineral,sorbed:v.sorbed};bio.phosphate=v.dissolved;bio.ammonium=v.ammonium;bio.biomass.solubilizer=v.biomass;l.C=v.labileC+v.deadC;l.N+=v.deadN;l.P+=v.deadP;co2=v.co2;oxygen=v.oxygen;
  }
 }
 }
 if(aqueous&&waterVolume>0)waterGas={...waterGas,CO2:co2/cMass,O2:oxygen,N2:atmosphere};else soil={...soil,CO2:co2/cMass,O2:oxygen,N2:atmosphere};
 aqueousExchange();
 soilExchange();
 if(poreDisplacement&&poreVolume===0){const d=displacePoreGas(air,soil,0,0);air=d.atmosphere;soil=d.soil;}
 const state={air,soil,bio,...(aqueous?{waterGas}:{}),...(poreDisplacement?{poreVolume}:{}),...(phosphorus?{phosphorus}:{})},after=totals(state);
 return {state,root,flux:{...micro.flux,fixation:fixed,weathered,mobilized,plantGrowth:plantCompetition?micro.plantGrowth:root.growth},residual:Object.fromEntries(['C','N','P'].map(k=>[k,before[k]-after[k]]))};
}
