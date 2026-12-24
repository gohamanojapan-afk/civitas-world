import {rootCarbonStep} from './dawn-lab-root-carbon.mjs';
import {energyDemography} from './dawn-lab-energy.mjs';

// kg elemental C/N/P per COMMON reference m²; J per reference m².
// Shared provisional functional groups, not regional fitting or observed rates.
export const phytoN=.1,phytoP=.01,animalN=.1,animalP=.01,energyPerC=39e6;
export function foodTotals(s){
 const p=s.phyto??{body:0,reserve:0},a=s.grazer??{body:0};
 return [p.body+p.reserve+a.body+((s.predator?.body??0)+(s.scavenger?.body??0)),p.body*phytoN+(a.body+((s.predator?.body??0)+(s.scavenger?.body??0)))*animalN,p.body*phytoP+(a.body+((s.predator?.body??0)+(s.scavenger?.body??0)))*animalP];
}
const oPerC=31.9988/12.011;
export function primaryStep(s,{dt,volume,area,surface,temp,light,mixedDepth=Infinity}){
 const p=s.phyto,r=s.resources;
 if(![dt,volume,area,surface,light,p.body,p.reserve].every(v=>Number.isFinite(v)&&v>=0)||!dt||!area||!Number.isFinite(temp))throw RangeError('primary '+JSON.stringify({dt,volume,area,surface,light,p,temp}));
 const wet=volume>0&&surface>0,depth=wet?volume/surface:0,thermal=2**((temp-20)/10);
 // Depth-averaged Beer-Lambert light; finite incident energy over wetted area.
 const illuminated=Math.min(depth,mixedDepth);
 const attenuation=wet?-Math.expm1(-illuminated)/illuminated:0;
 const incident=wet?3e9*light*surface/area*dt:0;
 const potential=Math.min(p.body*4*thermal*dt*light*attenuation,incident*.02/energyPerC);
 const z=rootCarbonStep({plant:p.body,reserve:p.reserve,atmosphericC:r.co2,labileC:r.labileC,ammonium:r.ammonium,nitrate:r.nitrate,phosphate:r.phosphate},{dt:dt*thermal,assimilation:potential,maintenanceRate:.2,nRatio:phytoN,pRatio:phytoP,oxygenBudget:r.oxygen});
 const q=z.state;
 // W3 subtraction may leave a negative reserve at roundoff (e.g. -2.6e-23).
 // Correct only that rounding error, debiting the same C from finite CO2/labile C.
 if(q.reserve<0){
  const correction=-q.reserve;
  if(correction>1e-15||q.atmosphericC+q.labileC<correction)throw RangeError('negative producer reserve');
  const gas=Math.min(q.atmosphericC,correction);
  q.reserve=0;q.atmosphericC-=gas;q.labileC-=correction-gas;
 }
 const excess=Math.max(0,q.reserve-.25*q.plant),reserve=q.reserve-excess;
 const frac=-Math.expm1(-(wet?.35:1.5)*thermal*dt),death=q.plant*frac,deadReserve=reserve*frac;
 const oxygen=(z.fixed-z.maintenance)*oPerC;
 const state={...s,phyto:{body:q.plant-death,reserve:reserve-deadReserve},resources:{...r,co2:q.atmosphericC,labileC:q.labileC+excess,ammonium:q.ammonium,nitrate:q.nitrate,phosphate:q.phosphate,oxygen:Math.max(0,r.oxygen+oxygen)},deadC:s.deadC+death+deadReserve,deadN:s.deadN+death*phytoN,deadP:s.deadP+death*phytoP};
 // Gross fixation, respiration and all organic destinations are explicit.
 const captured=z.fixed*energyPerC,heat=z.maintenance*energyPerC,uncaptured=incident-captured;
 const energyResidual=captured-heat+(p.body+p.reserve-state.phyto.body-state.phyto.reserve-death-deadReserve-z.exudate-excess)*energyPerC;
 return {state,fixed:z.fixed,growth:z.growth,death,exudate:z.exudate+excess,maintenance:z.maintenance,incident,captured,heat,uncaptured,oxygen,energyResidual};
}
export function grazeStep(s,{dt,temp,wet=true,aquatic=false,intakeCap=false,access=false}){
 const a=s.grazer.body,r=s.resources,p=aquatic?s.phyto:s.plants.p;
 const edible=aquatic?p.body:p.carbon;
 const total=aquatic?p.body:p.carbon+p.reserveC+(p.rootC??0)+(p.supportC??0)+(p.seedC??0);
 const availableN=aquatic?edible*phytoN:p.nitrogen,availableP=aquatic?edible*phytoP:p.phosphorus;
 const h=dt*2**((temp-20)/10);
 const food=wet?Math.min(edible,a*8*h*edible/(edible+.001)*(access&&!aquatic?edible/(edible+.001):1),intakeCap?a*2*h:Infinity,r.oxygen/oPerC):0;
 const fraction=total?food/total:0,foodN=availableN*fraction,foodP=availableP*fraction;
 // Use W3 energy demography in kg C-equivalent (no animal reserve at this stage).
 const z=energyDemography({animals:a,reserve:0,foodEnergy:food,foodN:Math.min(foodN,foodP/animalP*animalN)}, {intake:2,birth:2,death:.2,starvation:2,bodyN:animalN,maintenanceFraction:.7,reserveDays:0,birthEnergy:1},h);
 const resp=z.maintenance+z.dissipated,oxygen=resp*oPerC;
 const state={...s,grazer:{body:z.animals},resources:{...r,co2:r.co2+resp,oxygen:Math.max(0,r.oxygen-oxygen),ammonium:r.ammonium+Math.max(0,foodN-z.births*animalN),phosphate:r.phosphate+Math.max(0,foodP-z.births*animalP)},deadC:s.deadC+z.deaths,deadN:s.deadN+z.deaths*animalN,deadP:s.deadP+z.deaths*animalP};
 if(aquatic)state.phyto={...p,body:p.body-food};
 else state.plants={...s.plants,p:{...p,carbon:p.carbon-food,nitrogen:p.nitrogen-foodN,phosphorus:p.phosphorus-foodP}};
 return {state,food,births:z.births,deaths:z.deaths,resp,heat:resp*energyPerC,oxygen,energyResidual:z.energyResidual*energyPerC};
}
// Seed from pre-existing soil stocks only. Both experimental and control arms
// receive identical inventories; dry beds hold the initial inoculum, no reseeding.
export function seedFood(soil,habitat,{producer=false}={}){
 const body=.0002,animal=.00005;
 soil.deadC-=body*Number(producer)+animal;
 soil.deadN-=body*phytoN*Number(producer)+animal*animalN;
 soil.deadP-=body*phytoP*Number(producer)+animal*animalP;
 habitat.grazer={body:animal};
 if(producer){
  habitat.phyto={body,reserve:0};
  for(const [k,v] of [['co2',.002],['ammonium',.0001],['phosphate',.00002]]){
   soil.resources[k]-=v;habitat.resources[k]+=v;
  }
  soil.guilds.decomposer.active-=.00005;habitat.guilds.decomposer.active+=.00005;
 }
}

// One higher trophic guild: fish in water, carnivore on land.
export function predatorStep(s,{dt,temp,wet=true,intakeCap=false,interference=0}){
 const a=s.predator.body,b=s.grazer.body,r=s.resources,h=dt*2**((temp-20)/10);
 const food=wet?Math.min(b,a*4*h*b/(b+.0001+interference*a),intakeCap?a*2*h:Infinity,r.oxygen/oPerC):0;
 const z=energyDemography({animals:a,reserve:0,foodEnergy:food,foodN:food*animalN},{intake:2,birth:2,death:.2,starvation:2,bodyN:animalN,maintenanceFraction:.7,reserveDays:0,birthEnergy:1},h);
 const resp=z.maintenance+z.dissipated,oxygen=resp*oPerC;
 return {state:{...s,predator:{body:z.animals},grazer:{body:b-food},resources:{...r,co2:r.co2+resp,oxygen:Math.max(0,r.oxygen-oxygen),ammonium:r.ammonium+(food-z.births)*animalN,phosphate:r.phosphate+(food-z.births)*animalP},deadC:s.deadC+z.deaths,deadN:s.deadN+z.deaths*animalN,deadP:s.deadP+z.deaths*animalP},food,births:z.births,deaths:z.deaths,resp,oxygen,heat:resp*energyPerC,energyResidual:z.energyResidual*energyPerC};
}
export function seedPredator(soil,habitat){const body=.000005;soil.deadC-=body;soil.deadN-=body*animalN;soil.deadP-=body*animalP;habitat.predator={body};}

// Riparian predator consumes a bounded fraction of local fish. Transfer prey
// into terrestrial predator biomass and metabolic products in a separate ledger.
// Supplemental feeding uses positive maintenance allocation; no second mortality charge.
export function riparianTransfer(land,water,{dt,wet=true,rate=.5,sharedBudget=Infinity}){
 const fish=water.predator?.body??0, hunter=land.predator?.body??0;
 const food=wet?Math.min(fish,hunter*rate*dt,sharedBudget,land.resources.oxygen/oPerC):0;
 if(!food)return {land,water,food:0,oxygen:0};
 const z=energyDemography({animals:hunter,reserve:0,foodEnergy:food,foodN:food*animalN},{intake:2,birth:2,death:0,starvation:0,bodyN:animalN,maintenanceFraction:.7,reserveDays:0,birthEnergy:1},dt);
 const resp=z.maintenance+z.dissipated,oxygen=resp*oPerC;
 return {land:{...land,predator:{body:z.animals},resources:{...land.resources,co2:land.resources.co2+resp,oxygen:Math.max(0,land.resources.oxygen-oxygen),ammonium:land.resources.ammonium+(food-z.births)*animalN,phosphate:land.resources.phosphate+(food-z.births)*animalP},deadC:land.deadC+z.deaths,deadN:land.deadN+z.deaths*animalN,deadP:land.deadP+z.deaths*animalP},water:{...water,predator:{body:fish-food}},food,oxygen};
}

// Coarse detritivore/scavenger: shared dead organic pool, not exclusively carcasses.
export function scavengerStep(s,{dt,temp,wet=true,intakeCap=false}){
 const a=s.scavenger.body,r=s.resources,h=dt*2**((temp-20)/10);
 const food=wet?Math.min(s.deadC,a*4*h*s.deadC/(s.deadC+.001),intakeCap?a*2*h:Infinity,r.oxygen/oPerC):0;
 const f=s.deadC?food/s.deadC:0,N=s.deadN*f,P=s.deadP*f;
 const z=energyDemography({animals:a,reserve:0,foodEnergy:food,foodN:Math.min(N,P/animalP*animalN)},{intake:2,birth:2,death:.2,starvation:2,bodyN:animalN,maintenanceFraction:.7,reserveDays:0,birthEnergy:1},h);
 const resp=z.maintenance+z.dissipated,oxygen=resp*oPerC;
 return {state:{...s,scavenger:{body:z.animals},resources:{...r,co2:r.co2+resp,oxygen:Math.max(0,r.oxygen-oxygen),ammonium:r.ammonium+Math.max(0,N-z.births*animalN),phosphate:r.phosphate+Math.max(0,P-z.births*animalP)},deadC:s.deadC-food+z.deaths,deadN:s.deadN-N+z.deaths*animalN,deadP:s.deadP-P+z.deaths*animalP},food,oxygen};
}
export function seedScavenger(s){const body=.000005;s.deadC-=body;s.deadN-=body*animalN;s.deadP-=body*animalP;s.scavenger={body};}

// Snapshot-based movement on explicit undirected links, common reference area.
// Each donor has one bounded departure budget, shared among better destinations.
export function migrateGuild(habitats,links,guild,score,dt,rate=.5){
 const stock=habitats.map(s=>s[guild]?.body??0),scores=habitats.map(score),delta=stock.map(()=>0),adj=stock.map(()=>[]);
 for(const [i,j] of links){adj[i].push(j);adj[j].push(i);}
 let moved=0;
 for(let i=0;i<stock.length;i++){
  const bids=adj[i].map(j=>[j,Math.max(0,scores[j]-scores[i])]).filter(x=>x[1]>0),sum=bids.reduce((a,x)=>a+x[1],0);
  if(!sum)continue;
  const q=stock[i]*(-Math.expm1(-rate*dt))*Math.min(1,sum);
  delta[i]-=q;moved+=q;for(const [j,w] of bids)delta[j]+=q*w/sum;
 }
 for(let i=0;i<stock.length;i++)if(habitats[i][guild])habitats[i][guild]={body:stock[i]+delta[i]};
 return {delta,moved};
}

// ECO-004: mobilize protected root and seed carbon, retaining tissue N/P in plant pool.
export function regeneratePlant(s,{dt,moisture}){
 const p=s.plants.p,root=p.rootC??0,seed=p.seedC??0;
 const sprout=seed*(-Math.expm1(-4*moisture*dt)),mobilized=root*(-Math.expm1(-3*moisture*dt));
 return {...s,plants:{...s.plants,p:{...p,carbon:p.carbon+sprout+mobilized,rootC:root-mobilized,seedC:seed-sprout}}};
}
// Allocate newly available shoot carbon to protected tissues; no external carbon.
export function protectGrowth(s,growth){
 const p=s.plants.p,q=Math.min(p.carbon,Math.max(0,growth));
 return {...s,plants:{...s.plants,p:{...p,carbon:p.carbon-.3*q,rootC:(p.rootC??0)+.25*q,seedC:(p.seedC??0)+.05*q}}};
}

// ECO-002/005 isolated reserve and carcass ledger; carbon-equivalent energy.
// Body and reserve are distinct; carcass is not plant litter.
export function consumerBudget({body,reserve=0,carcassC=0,carcassN=0,carcassP=0},offers,{dt,reserveDays=60,oxygen=Infinity,maintenanceFraction=.7,migrationFraction=0,intakeRate=2,birthRate=2}){
 const cap=Math.min(body*intakeRate*dt,oxygen/oPerC),sum=offers.reduce((a,x)=>a+x.C,0),f=sum?Math.min(1,cap/sum):0;
 const consumed=offers.map(x=>({C:x.C*f,N:x.N*f,P:x.P*f}));
 const [C,N,P]=['C','N','P'].map(k=>consumed.reduce((a,x)=>a+x[k],0));
 // Reserve oxidation also requires oxygen. Limit usable reserve, keep remainder.
 const usable=Math.min(reserve,Math.max(0,oxygen/oPerC-C));
 const migrationEnergy=Math.max(0,C-body*intakeRate*maintenanceFraction*dt)*Math.min(1,Math.max(0,migrationFraction));
 const z=energyDemography({animals:body,reserve:usable,foodEnergy:C-migrationEnergy,foodN:Math.min(N,P/animalP*animalN)},{intake:intakeRate,birth:birthRate,death:.2,starvation:2,bodyN:animalN,maintenanceFraction,reserveDays,birthEnergy:1},dt);
 return {body:z.animals,reserve:reserve-usable+z.reserve+migrationEnergy,migrationEnergy,carcassC:carcassC+z.deaths+z.deadReserve,carcassN:carcassN+z.deaths*animalN,carcassP:carcassP+z.deaths*animalP,consumed,resp:z.maintenance+z.dissipated,wasteN:N-z.births*animalN,wasteP:P-z.births*animalP,energyResidual:z.energyResidual,maintenance:z.maintenance,births:z.births,deaths:z.deaths,need:body*intakeRate*maintenanceFraction*dt,starvationDeaths:z.deaths*(2*z.deficit)/(.2+2*z.deficit),naturalDeaths:z.deaths*.2/(.2+2*z.deficit)};
}

