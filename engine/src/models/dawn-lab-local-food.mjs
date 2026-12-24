import {regeneratePlant,protectGrowth,consumerBudget,animalN,animalP} from './dawn-lab-primary-food.mjs';
// Closed CNP, kg/m²; prescribed moisture/light and unlimited atmospheric oxygen.
// Detailed: two litter fractions with identical decay rates; reduced: one litter pool.
export function initialLocal(reduced=false){
 return {plants:{p:{carbon:.02,rootC:.008,seedC:.002,nitrogen:.003,phosphorus:.0003}},grazer:{body:.001,reserve:.0001},predator:{body:.0002,reserve:.00002},scavenger:{body:.0001,reserve:0},carcass:[.001,.0001,.00001],litter:reduced?[[.01,.001,.0001]]:[[.006,.0006,.00006],[.004,.0004,.00004]],mineral:[.1,.01,.001]};
}
export function localTotals(s){
 const p=s.plants.p,t=[p.carbon+p.rootC+p.seedC,p.nitrogen,p.phosphorus];
 for(const a of [s.grazer,s.predator,s.scavenger]){t[0]+=a.body+a.reserve;t[1]+=a.body*animalN;t[2]+=a.body*animalP;}
 for(const a of [s.carcass,...s.litter,s.mineral])for(let k=0;k<3;k++)t[k]+=a[k];
 return t;
}
const add=(a,b)=>{for(let k=0;k<3;k++)a[k]+=b[k];};
const take=(a,q)=>{const f=a[0]?Math.min(1,q/a[0]):0,b=a.map(x=>x*f);for(let k=0;k<3;k++)a[k]-=b[k];return b;};
export function allocateCarrion(stock,bids){
 const sum=Object.values(bids).sort((a,b)=>a-b).reduce((a,b)=>a+b,0),scale=sum?Math.min(1,stock/sum):0;
 return Object.fromEntries(Object.entries(bids).map(([k,v])=>[k,v*scale]));
}
export function makeDecayCache(dt,rates){return {dt,rates:[...rates],fractions:[0,1].map(w=>rates.map(k=>-Math.expm1(-k*w*dt)))};}
export function prepareLocalStepper(dt,rates,options={}){
 const fixed=Object.freeze([...rates]),cache=makeDecayCache(dt,fixed);
 return (s,wet)=>localStep(s,dt,wet,{...options,litterRates:fixed,decayCache:cache,preparedFractions:s.litter.length===fixed.length&&(wet===0||wet===1)?cache.fractions[wet]:null});
}
// Backward Euler for frozen maximum uptake, no change to biological half saturation.
export function implicitUptake(m,vdt,h){
 if(m<=0||vdt<=0)return 0;
 if(h<=0)return Math.min(m,vdt);
 const b=h+vdt-m,disc=Math.hypot(b,2*Math.sqrt(m*h));
 const remaining=b>=0?2*m*h/(disc+b):(disc-b)/2;
 return Math.max(0,Math.min(m,m-remaining));
}
export function localStep(s,dt,wet,{regeneration=true,reserveDays=60,predation=true,forageRate=8,diagnostic=null,litterRates=null,escapeScale=0,refugeFraction=0,switchScale=0,carrionEnabled=true,decayCache=null,preparedFractions=null,reverseConsumers=false,priorityAllocation=false,legacyPreference=false,carrionHalfSaturation=0,scavengerHalfSaturation=carrionHalfSaturation,scavengerMaintenance=.7,microbialCarrionRate=1,mineralHalfSaturation=0,implicitMineral=false,migrationFractions=null,predatorRate=4,predatorInterference=1,predatorMaintenance=.7,predatorIntake=2,predatorBirth=2,simplePredation=false,boundaryHunt=null}={}){
 const mineralBefore=s.mineral[0];
 if(regeneration)s.plants=regeneratePlant(s,{dt,moisture:wet}).plants;
 let p=s.plants.p;
 const available=Math.min(s.mineral[0],s.mineral[1]/animalN,s.mineral[2]/animalP);
 const growth=implicitMineral?implicitUptake(available,p.carbon*2*wet*dt,mineralHalfSaturation):Math.min(available,p.carbon*2*wet*dt*(mineralHalfSaturation>0?available/(available+mineralHalfSaturation):1));
 if(diagnostic)diagnostic.mineralUptake=(diagnostic.mineralUptake??0)+growth;
 add(s.mineral,[-growth,-growth*animalN,-growth*animalP]);p.carbon+=growth;p.nitrogen+=growth*animalN;p.phosphorus+=growth*animalP;
 if(regeneration){s.plants=protectGrowth(s,growth).plants;p=s.plants.p;}
 const plantTake=q=>{const f=q/(p.carbon+p.rootC+p.seedC||1),b=[q,p.nitrogen*f,p.phosphorus*f];p.carbon-=q;p.nitrogen-=b[1];p.phosphorus-=b[2];return b;};
 const litter=plantTake(p.carbon*(-Math.expm1(-(.2+1-wet)*dt)));
 for(const a of s.litter)add(a,litter.map(x=>x/s.litter.length));
 const feed=(key,offers,debit)=>{
  const a=s[key],z=consumerBudget(a,offers.map(b=>({C:b[0],N:b[1],P:b[2]})),{dt,reserveDays,maintenanceFraction:key==='scavenger'?scavengerMaintenance:key==='predator'?predatorMaintenance:.7,intakeRate:key==='predator'?predatorIntake:2,birthRate:key==='predator'?predatorBirth:2,migrationFraction:migrationFractions?.[key]??0});
  if(diagnostic){for(const k of ['births','deaths','naturalDeaths','starvationDeaths','need','maintenance','migrationEnergy','resp','energyResidual'])diagnostic[key+k]=(diagnostic[key+k]??0)+z[k];if(key==='scavenger'){for(const k of ['maintenance','births','deaths'])diagnostic[k]=(diagnostic[k]??0)+z[k];diagnostic.scavengerExposure=(diagnostic.scavengerExposure??0)+a.body*dt;diagnostic.scavengerNeed=(diagnostic.scavengerNeed??0)+a.body*2*scavengerMaintenance*dt;}diagnostic[key+'Intake']=(diagnostic[key+'Intake']??0)+z.consumed.reduce((a,b)=>a+b.C,0);diagnostic[key+'NetBody']=(diagnostic[key+'NetBody']??0)+z.body-a.body;if(key==='predator'){diagnostic.predatorExposure=(diagnostic.predatorExposure??0)+a.body*dt;diagnostic.predatorPreyExposure=(diagnostic.predatorPreyExposure??0)+a.body*dt*(s.grazer.body+s.grazer.reserve);diagnostic.predatorCarrionExposure=(diagnostic.predatorCarrionExposure??0)+a.body*dt*s.carcass[0];diagnostic.predation=(diagnostic.predation??0)+z.consumed[0].C;diagnostic.predationBody=(diagnostic.predationBody??0)+(s.grazer.body+s.grazer.reserve?z.consumed[0].C*s.grazer.body/(s.grazer.body+s.grazer.reserve):0);diagnostic.predatorCarrion=(diagnostic.predatorCarrion??0)+z.consumed[1].C;}}
  z.consumed.forEach((b,i)=>debit[i](b.C));
  s[key]={body:z.body,reserve:z.reserve};add(s.carcass,[z.carcassC,z.carcassN,z.carcassP]);if(diagnostic)diagnostic.carrionGenerated=(diagnostic.carrionGenerated??0)+z.carcassC;add(s.mineral,[z.resp,z.wasteN,z.wasteP]);
 };
 const plantOffer=Math.min(p.carbon,s.grazer.body*forageRate*dt*wet*p.carbon/(p.carbon+.001)),pf=plantOffer/(p.carbon+p.rootC+p.seedC||1);
 feed('grazer',[[plantOffer,p.nitrogen*pf,p.phosphorus*pf]],[plantTake]);
 const prey=s.grazer,preyC=prey.body+prey.reserve,accessible=preyC*(1-refugeFraction),escape=escapeScale>0?preyC/(preyC+escapeScale):1,preference=switchScale>0&&(legacyPreference||carrionEnabled&&predation)?(legacyPreference?preyC:accessible)/((legacyPreference?preyC:accessible)+switchScale*s.carcass[0]+1e-30):predation?1:0,preyOffer=predation?Math.min(accessible,Math.max(0,boundaryHunt?.offer??0)+s.predator.body*predatorRate*dt*(simplePredation?preyC/.001:accessible/(accessible+.0001+predatorInterference*s.predator.body)*escape*preference)):0,f=preyC?preyOffer/preyC:0;
 const stock=s.carcass[0],availability=carrionHalfSaturation>0?stock/(stock+carrionHalfSaturation):1,rawCarr=carrionEnabled?Math.min(stock,s.predator.body*dt*availability*(switchScale>0?1+3*(1-preference):1)):0;
 // Cap predator's combined bids before competition; unused allocation is not reassigned.
 const cap=s.predator.body*predatorIntake*dt,scale=preyOffer+rawCarr?Math.min(1,cap/(preyOffer+rawCarr)):0;
 const hunt=preyOffer*scale,hf=preyC?hunt/preyC:0;
 const bids={predator:rawCarr*scale,scavenger:Math.min(stock,s.scavenger.body*2*dt*(scavengerHalfSaturation>0?stock/(stock+scavengerHalfSaturation):1)),microbe:stock*(-Math.expm1(-microbialCarrionRate*wet*dt))};
 const allocation=priorityAllocation?{predator:Math.min(stock,bids.predator),...allocateCarrion(Math.max(0,stock-bids.predator),{scavenger:bids.scavenger,microbe:bids.microbe})}:allocateCarrion(stock,bids);
 const portion=q=>s.carcass.map(x=>stock?x*q/stock:0);
 const pc=portion(allocation.predator),sc=portion(allocation.scavenger),mc=portion(allocation.microbe);
 // Debit the common snapshot before any consumer returns new carcasses.
 for(let k=0;k<3;k++)s.carcass[k]=Math.max(0,s.carcass[k]-pc[k]-sc[k]-mc[k]);
 add(s.mineral,mc);
 if(diagnostic)diagnostic.microbialCarrion=(diagnostic.microbialCarrion??0)+mc[0];
 const predatorReaction=()=>feed('predator',[[hunt,prey.body*animalN*hf,prey.body*animalP*hf],pc],[q=>{const f=preyC?q/preyC:0;prey.body*=1-f;prey.reserve*=1-f;},()=>{}]);
 const scavengerReaction=()=>feed('scavenger',[sc],[()=>{}]);
 if(reverseConsumers){scavengerReaction();predatorReaction();}else{predatorReaction();scavengerReaction();}
 const validCache=preparedFractions!==null||decayCache?.dt===dt&&(wet===0||wet===1)&&decayCache.rates.length===s.litter.length&&decayCache.rates.every((k,i)=>k===(litterRates?.[i]??.4));
 for(const [i,a] of s.litter.entries()){const fraction=validCache?(preparedFractions??decayCache.fractions[wet])[i]:-Math.expm1(-(litterRates?.[i]??.4)*wet*dt);if(validCache){for(let k=0;k<3;k++){const q=a[k]*fraction;a[k]-=q;s.mineral[k]+=q;}}else add(s.mineral,take(a,a[0]*fraction));}
 if(diagnostic){diagnostic.mineralSupply=(diagnostic.mineralSupply??0)+s.mineral[0]-mineralBefore+growth;}
 return s;
}

