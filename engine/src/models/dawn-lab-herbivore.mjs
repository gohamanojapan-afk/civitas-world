import {energyDemography} from './dawn-lab-energy.mjs';
// Detached herbivore prototype. Density: adult-equivalent animals/ha.
// Plant and animal nitrogen conserved; respiration/energy not modeled as mass.
export function herbivoreStep(s,p,dt){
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
