// Detached nitrogen-based decomposer prototype; kg N/ha, years.
// Organic pools are substrate, microbial biomass is a separate stock.
// Temperature activity is an external dimensionless factor, not a climate model.
export function decomposerStep(s,p,dt){
 const {moisture=1,temperatureActivity=1,uptake=12,halfSaturation=.5,assimilation=.25,mortality=2,dormancyRate=0,wakeRate=4,dormantMortality=.02}=p;
 const keys=['litterN','dungN','carrionN'];
 if(![...keys.map(k=>s[k]),s.microbialN,s.dormantN??0,s.mineralN,dormancyRate,wakeRate,dormantMortality,moisture,temperatureActivity,uptake,halfSaturation,assimilation,mortality,dt].every(v=>Number.isFinite(v)&&v>=0)||!dt||!halfSaturation||moisture>1||temperatureActivity>1||assimilation>1)throw RangeError('decomposer inputs');
 const x={...s},total=keys.reduce((a,k)=>a+s[k],0);
 const activity=moisture*temperatureActivity;
 const dormant=s.dormantN??0;
 const sleep=s.microbialN*(-Math.expm1(-dormancyRate*(1-activity)*dt));
 const wake=dormant*(-Math.expm1(-wakeRate*activity*dt));
 const active=s.microbialN-sleep+wake,rest=dormant+sleep-wake;
 const consumed=Math.min(total,active*uptake*activity*dt*total/(total+halfSaturation));
 for(const k of keys)x[k]-=total?consumed*s[k]/total:0;
 const dead=active*(-Math.expm1(-mortality*dt));
 const deadDormant=rest*(-Math.expm1(-dormantMortality*dt));
 x.microbialN=active-dead+consumed*assimilation;
 if(s.dormantN!==undefined||dormancyRate>0)x.dormantN=rest-deadDormant;
 x.litterN+=dead+deadDormant;
 x.mineralN+=consumed*(1-assimilation);
 const sum=y=>keys.reduce((a,k)=>a+y[k],y.microbialN+(y.dormantN??0)+y.mineralN);
 return {state:x,consumed,mineralized:consumed*(1-assimilation),dead,activity,nResidual:sum(s)-sum(x)};
}
