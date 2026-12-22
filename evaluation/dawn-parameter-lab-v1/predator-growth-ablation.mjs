// Frozen experimental kernels, not production changes.
// Energy in kg of reference-food energy equivalent per ha; not dry mass.
// Maintenance has priority, reproduction uses current surplus, reserve buffers deficits.
function energyDemography({animals, reserve, foodEnergy, foodN},p,dt){
 const {intake=365,birth=.5,death=.1,starvation=1.5,bodyN=1,maintenanceFraction=.7,reserveDays=60,birthEnergy=100}=p;
 if(![animals,reserve,foodEnergy,foodN,intake,birth,death,starvation,bodyN,maintenanceFraction,reserveDays,birthEnergy,dt].every(x=>Number.isFinite(x)&&x>=0)||!dt||!bodyN||!birthEnergy||!intake||!maintenanceFraction||maintenanceFraction>1)throw RangeError('energy inputs');
 const need=animals*intake*maintenanceFraction*dt;
 const maintenance=Math.min(need,foodEnergy+reserve);
 const deficit=need?1-maintenance/need:0;
 const draw=Math.min(reserve,Math.max(0,maintenance-foodEnergy));
 const surplus=Math.max(0,foodEnergy-maintenance);
 const deaths=animals*(-Math.expm1(-(death+starvation*deficit)*dt));
 const survivors=animals-deaths;
 const births=Math.min(survivors*birth*dt,foodN/bodyN,surplus/birthEnergy);
 const reproduction=births*birthEnergy;
 const remaining=reserve-draw;
 const deadReserve=animals?remaining*deaths/animals:remaining;
 const capacity=(survivors+births)*intake*maintenanceFraction*reserveDays/365;
 const nextReserve=Math.max(0,Math.min(capacity,remaining-deadReserve+surplus-reproduction));
 const dissipated=Math.max(0,remaining-deadReserve+surplus-reproduction-nextReserve);
 return {animals:survivors+births,reserve:nextReserve,births,deaths,maintenance,deficit,draw,reproduction,deadReserve,dissipated,energyResidual:reserve+foodEnergy-maintenance-reproduction-deadReserve-dissipated-nextReserve};
}

// Isolated integrated plant pools. kg DM/ha, kg N/ha, years.
// Litter nitrogen tracked independently because tissue concentrations differ.
function ediblePlantStep(s,p,dt){
 const {grassCapacity=600,woodCapacity=2000,moisture=1,inputRate=0,lossRate=0,disturbance=0,grassGrowthMode='gap'}=p;
 const keys=['grass','wood','leaf','dryGrass','litter','litterN','mineral','soil'];
 if(![...keys.map(k=>s[k]),grassCapacity,woodCapacity,moisture,inputRate,lossRate,disturbance,dt].every(x=>Number.isFinite(x)&&x>=0)||s.soil>1||moisture>1||dt<=0)throw RangeError('inputs');
 const q=[.015,.003,.02],f=r=>-Math.expm1(-r*dt);
 const old=[s.grass,s.wood,s.leaf];
 const target=[grassCapacity*s.soil*moisture,woodCapacity*s.soil,s.wood*.12*(.3+.7*moisture)];
 const deaths=[Math.max(0,old[0]-target[0])*f(6),old[1]*f(.02),Math.max(0,old[2]-target[2])*f(4)];
 const potential=target.map((t,i)=>Math.max(0,t-old[i])*f([12,.15*moisture,8][i]));
 if(grassGrowthMode!=='gap'&&target[0]>0){const v=Math.min(1,old[0]/target[0]);potential[0]=Math.max(0,target[0]-old[0])*f(12*(grassGrowthMode==='seeded'?v+.02:v));}
 const sum=a=>a.reduce((x,y)=>x+y,0), nitrogen=a=>sum(a.map((x,i)=>x*q[i]));
 const dry=s.dryGrass+deaths[0],litter=s.litter+deaths[1]+deaths[2],litterN=s.litterN+deaths[1]*q[1]+deaths[2]*q[2],fraction=f(1.5);
 const decomposed=(litter+dry)*fraction,returned=(litterN+dry*q[0])*fraction,input=inputRate*dt;
 const available=s.mineral+returned+input,loss=available*f(lossRate),demand=nitrogen(potential);
 const scale=demand?Math.min(1,(available-loss)/demand):1;
 const growth=potential.map(x=>x*scale),uptake=nitrogen(growth);
 const [grass,wood,leaf]=old.map((x,i)=>x-deaths[i]+growth[i]);
 // Slow soil condition is separate from seasonal greenness and mineral N.
 // Background recovery and explicit disturbance only; erosion feedback deferred.
 const rate=.005+disturbance;
 const soil=.005/rate+(s.soil-.005/rate)*Math.exp(-rate*dt);
 const state={grass,wood,leaf,dryGrass:dry*(1-fraction),litter:litter*(1-fraction),litterN:litterN*(1-fraction),mineral:Math.max(0,available-loss-uptake),soil};
 const totalN=x=>nitrogen([x.grass,x.wood,x.leaf])+x.dryGrass*q[0]+x.litterN+x.mineral;
 const totalDM=x=>x.grass+x.wood+x.leaf+x.dryGrass+x.litter;
 return {state,production:sum(growth),growth,uptake,returned,input,loss,decomposed,scale,nResidual:totalN(s)+input-loss-totalN(state),dmResidual:totalDM(s)+sum(growth)-decomposed-totalDM(state)};
}


// Detached herbivore prototype. Density: adult-equivalent animals/ha.
// Plant and animal nitrogen conserved; respiration/energy not modeled as mass.
function herbivoreStep(s,p,dt){
 const {intake=365,birth=.5,death=.1,starvation=1.5,bodyN=1,quality=[1,.45,.8],preference=[1,.5,.7],selection='proportional',searchHalfSaturation=0}=p;
 const keys=['grass','dryGrass','leaf'],q=[.015,.015,.02];
 if(![...keys.map(k=>s[k]),s.animals,s.mineral,s.wasteN,intake,birth,death,starvation,bodyN,dt,...quality,...preference].every(x=>Number.isFinite(x)&&x>=0)||bodyN<=0||dt<=0||intake<=0||quality.length!==3||preference.length!==3||quality.some(x=>x>1))throw RangeError('herbivore inputs');
 const demand=s.animals*intake*dt;
 const weights=keys.map((k,i)=>s[k]*preference[i]*quality[i]),sum=a=>a.reduce((x,y)=>x+y,0);
 if(!['proportional','quality'].includes(selection)||!Number.isFinite(searchHalfSaturation)||searchHalfSaturation<0)throw RangeError('selection');
 const eaten=[0,0,0];
 let remaining=demand;
 if(selection==='quality'){
  for(const i of [0,1,2].sort((a,b)=>quality[b]-quality[a])){
   const stock=s[keys[i]];
   if(!preference[i]||!quality[i]||!stock)continue;
   const access=stock/(stock+searchHalfSaturation);
   eaten[i]=Math.min(stock,remaining*access);remaining-=eaten[i];
  }
 }else for(let pass=0;pass<3&&remaining>0;pass++){
  const active=weights.map((w,i)=>s[keys[i]]>eaten[i]?w:0),den=sum(active);
  if(!den)break;
  const add=keys.map((k,i)=>Math.min(s[k]-eaten[i],remaining*active[i]/den));
  add.forEach((v,i)=>eaten[i]+=v);
  remaining=Math.max(0,remaining-sum(add));
 }
 const foodN=sum(eaten.map((x,i)=>x*q[i]));
 const nutrition=demand?Math.min(1,sum(eaten.map((x,i)=>x*quality[i]))/demand):0;
 const energy=p.energy?energyDemography({animals:s.animals,reserve:s.reserve??0,foodEnergy:sum(eaten.map((x,i)=>x*quality[i])),foodN},{...p,...p.energy},dt):null;
 const deaths=energy?energy.deaths:s.animals*(-Math.expm1(-(death+starvation*(1-nutrition))*dt));
 const births=energy?energy.births:Math.min((s.animals-deaths)*birth*nutrition*dt,foodN/bodyN);
 const animals=s.animals-deaths+births;
 const state={...s,animals,wasteN:s.wasteN+foodN-births*bodyN+deaths*bodyN};
 if(energy)state.reserve=energy.reserve;
 keys.forEach((k,i)=>state[k]-=eaten[i]);
 const N=x=>sum(keys.map((k,i)=>x[k]*q[i]))+x.animals*bodyN+x.mineral+x.wasteN;
 return {state,eaten,nutrition,births,deaths,energy,nResidual:N(s)-N(state)};
}



function ecosystemStep(s,p,dt){
 const {wasteDecay=2,animal={},...plant}=p;
 if(!Number.isFinite(wasteDecay)||wasteDecay<0)throw RangeError('waste decay');
 const bodyN=animal.bodyN??1;
 const total=x=>.015*(x.grass+x.dryGrass)+.003*x.wood+.02*x.leaf+x.litterN+x.mineral+x.wasteN+x.animals*bodyN;
 const returned=s.wasteN*(-Math.expm1(-wasteDecay*dt));
 const a=ediblePlantStep({...s,mineral:s.mineral+returned},plant,dt);
 const b=herbivoreStep({...a.state,animals:s.animals,reserve:s.reserve??0,wasteN:s.wasteN-returned},animal,dt);
 return {...b,production:a.production,input:a.input,loss:a.loss,nResidual:total(s)+a.input-a.loss-total(b.state)};
}



// Detached three-level model. Energy is reference-food equivalent, not physical mass.
function predatorStep(s,p,dt){
 const {animal={},predator={},carcassDecay=2,...plant}=p;
 const {bodyN=2,intake=365,birth=.3,death=.1,starvation=1.5,maintenanceFraction=.7,reserveDays=30,birthEnergy=200,killRate=12,halfSaturation=.5,preyEnergy=60,edibleFraction=.8,interference=0,responsePower=1,limitHunting=false}=predator;
 const preyN=animal.bodyN??1;
 if(![s.predators,s.predatorReserve,s.carcassN,s.animals,s.reserve??0,carcassDecay,killRate,halfSaturation,preyEnergy,edibleFraction,interference,responsePower,dt].every(x=>Number.isFinite(x)&&x>=0)||!dt||responsePower<1||typeof limitHunting!=='boolean'||!halfSaturation||edibleFraction>1||animal.energy?.bodyN!==undefined)throw RangeError('predator inputs');
 const total=x=>.015*(x.grass+x.dryGrass)+.003*x.wood+.02*x.leaf+x.litterN+x.mineral+x.wasteN+x.animals*preyN+x.predators*bodyN+x.carcassN;
 const returned=s.carcassN*(-Math.expm1(-carcassDecay*dt));
 const a=ecosystemStep({...s,mineral:s.mineral+returned},{...plant,animal},dt);
 const h=a.state.animals;
 const response=h?1/(1+Math.pow(halfSaturation/h,responsePower)+interference*s.predators):0;
 const perKill=(preyEnergy+(h?(a.state.reserve??0)/h:0))*edibleFraction;
 const target=s.predators*(intake*maintenanceFraction*dt+birth*dt*birthEnergy+intake*maintenanceFraction*reserveDays/365);
 const need=Math.max(0,target-s.predatorReserve);
 const cap=limitHunting?(perKill?need/perKill:0):Infinity;
 const kills=Math.min(h,cap,s.predators*killRate*dt*response);
 const removedReserve=h?(a.state.reserve??0)*kills/h:0;
 const foodN=kills*preyN*edibleFraction;
 const foodEnergy=(kills*preyEnergy+removedReserve)*edibleFraction;
 const e=energyDemography({animals:s.predators,reserve:s.predatorReserve,foodEnergy,foodN},{bodyN,intake,birth,death,starvation,maintenanceFraction,reserveDays,birthEnergy},dt);
 const state={...a.state,animals:h-kills,reserve:Math.max(0,(a.state.reserve??0)-removedReserve),predators:e.animals,predatorReserve:e.reserve,carcassN:s.carcassN-returned+kills*preyN-foodN+e.deaths*bodyN,wasteN:a.state.wasteN+foodN-e.births*bodyN};
 return {state,kills,foodN,foodEnergy,removedReserve,inedibleEnergy:(kills*preyEnergy+removedReserve)*(1-edibleFraction),predatorEnergy:e,production:a.production,nResidual:total(s)+a.input-a.loss-total(state)};
}


const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:19.9,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};
for(const n of [48,192]){
const forcing=i=>({moisture:i%n>=n/4&&i%n<n/4+n/6?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
function run(s,alpha,opts,years){let h=0,p=0,g=0,prod=0,err=0;for(let i=0;i<years*n;i++){const r=predatorStep(s,{...forcing(i),...opts,predator:{interference:alpha}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=(years-100)*n){h+=s.animals/(100*n);p+=s.predators/(100*n);g+=s.grass/(100*n);prod+=r.production/100;}}return {s,h,p,g,prod,err};}
let mature=run(initial,30,{},300).s;mature={...mature,predators:.001,mineral:mature.mineral-.002};
const low=run(run(mature,20,{},1000).s,30,{},1000).s,high=run(mature,30,{},1000).s;
for(const [name,opts] of [['A',{}],['B',{grassGrowthMode:'logistic'}],['C',{grassGrowthMode:'seeded'}],['Dslow',{wasteDecay:.5}],['Dfast',{wasteDecay:8}],['E',{grassGrowthMode:'seeded',wasteDecay:.5}]]){
for(const [branch,s] of [['low',low],['high',high]]){const {s:_,...r}=run(s,30,opts,1000);console.log(JSON.stringify({n,name,branch,...r}));}
}
}