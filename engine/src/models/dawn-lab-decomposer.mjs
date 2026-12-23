// Detached nitrogen-based decomposer prototype; kg N/ha, years.
// Organic pools are substrate, microbial biomass is a separate stock.
// Temperature activity is an external dimensionless factor, not a climate model.
export function decomposerStep(s,p,dt){
 const {moisture=1,temperatureActivity=1,uptake=12,halfSaturation=.5,assimilation=.25,mortality=2}=p;
 const keys=['litterN','dungN','carrionN'];
 if(![...keys.map(k=>s[k]),s.microbialN,s.mineralN,moisture,temperatureActivity,uptake,halfSaturation,assimilation,mortality,dt].every(v=>Number.isFinite(v)&&v>=0)||!dt||!halfSaturation||moisture>1||temperatureActivity>1||assimilation>1)throw RangeError('decomposer inputs');
 const x={...s},total=keys.reduce((a,k)=>a+s[k],0);
 const activity=moisture*temperatureActivity;
 const consumed=Math.min(total,s.microbialN*uptake*activity*dt*total/(total+halfSaturation));
 for(const k of keys)x[k]-=total?consumed*s[k]/total:0;
 const dead=s.microbialN*(-Math.expm1(-mortality*dt));
 x.microbialN=s.microbialN-dead+consumed*assimilation;
 x.litterN+=dead;
 x.mineralN+=consumed*(1-assimilation);
 const sum=y=>keys.reduce((a,k)=>a+y[k],y.microbialN+y.mineralN);
 return {state:x,consumed,mineralized:consumed*(1-assimilation),dead,activity,nResidual:sum(s)-sum(x)};
}
