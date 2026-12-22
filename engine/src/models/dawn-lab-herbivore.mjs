// Detached herbivore prototype. Density: adult-equivalent animals/ha.
// Plant and animal nitrogen conserved; respiration/energy not modeled as mass.
export function herbivoreStep(s,p,dt){
 const {intake=365,birth=.5,death=.1,starvation=1.5,bodyN=1,quality=[1,.45,.8],preference=[1,.5,.7]}=p;
 const keys=['grass','dryGrass','leaf'],q=[.015,.015,.02];
 if(![...keys.map(k=>s[k]),s.animals,s.mineral,s.wasteN,intake,birth,death,starvation,bodyN,dt,...quality,...preference].every(x=>Number.isFinite(x)&&x>=0)||bodyN<=0||dt<=0||intake<=0||quality.length!==3||preference.length!==3||quality.some(x=>x>1))throw RangeError('herbivore inputs');
 const demand=s.animals*intake*dt;
 const weights=keys.map((k,i)=>s[k]*preference[i]*quality[i]),sum=a=>a.reduce((x,y)=>x+y,0);
 const total=sum(weights);
 const eaten=keys.map((k,i)=>total?Math.min(s[k],demand*weights[i]/total):0);
 const foodN=sum(eaten.map((x,i)=>x*q[i]));
 const nutrition=demand?Math.min(1,sum(eaten.map((x,i)=>x*quality[i]))/demand):0;
 const deaths=s.animals*(-Math.expm1(-(death+starvation*(1-nutrition))*dt));
 const births=Math.min((s.animals-deaths)*birth*nutrition*dt,foodN/bodyN);
 const animals=s.animals-deaths+births;
 const state={...s,animals,wasteN:s.wasteN+foodN-births*bodyN+deaths*bodyN};
 keys.forEach((k,i)=>state[k]-=eaten[i]);
 const N=x=>sum(keys.map((k,i)=>x[k]*q[i]))+x.animals*bodyN+x.mineral+x.wasteN;
 return {state,eaten,nutrition,births,deaths,nResidual:N(s)-N(state)};
}
