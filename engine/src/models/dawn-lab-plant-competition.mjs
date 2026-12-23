// Standalone competition kernel. Water quantities are mm per step.
// Simultaneous proportional allocation avoids ordering advantages.
export function plantCompetitionStep(plants,{soilWater,groundWater,pet,dt,seedMoisture=0,growthLimit}){
 const valid=x=>Number.isFinite(x)&&x>=0;
 if(![soilWater,groundWater,pet,dt,seedMoisture].every(valid)||dt===0||seedMoisture>1||!plants.length)throw RangeError('water inputs');
 const total=plants.reduce((s,p)=>s+p.cover,0);
 if(total>1+1e-12||plants.some(p=>![p.cover,p.access,p.cost,p.growth,p.mortality,p.seedRate].every(valid)||p.access>1||p.cost>1||!valid(p.droughtTolerance??0)||(p.droughtTolerance??0)>=1))throw RangeError('plant inputs');
 // Moisture-triggered reversible dormancy; activity is a fraction of live cover.
 const activityState=plants.map(p=>{
 if(p.dormancyThreshold===undefined)return {end:1,mean:1};
 const {dormancyThreshold:t,minimumActivity:m=.05,activity:a=1,activityRate:r=12}=p;
 if(![t,m,a,r].every(valid)||t<=0||t>1||m>1||a>1)throw RangeError('dormancy');
 const target=m+(1-m)*Math.min(1,seedMoisture/t);
 const k=r*dt;return {end:target+(a-target)*Math.exp(-k),mean:k===0?a:target+(a-target)*(-Math.expm1(-k))/k};
 });
 const activity=activityState.map(a=>a.mean);
 const demands=plants.map((p,i)=>p.cover*pet*dt*activity[i]);
 const sum=a=>a.reduce((s,v)=>s+v,0);
 const allocate=(d,stock)=>{const t=sum(d);return d.map(v=>t? v*Math.min(1,stock/t):0);};
 // Tissue water is expressed as mm over the entire land footprint.
 const stores=plants.map(p=>{const w=p.bodyWater??0,c=p.waterCapacity??0;if(![w,c].every(valid)||w>c*p.cover+1e-10)throw RangeError('body water');return w;});
 const soil=allocate(demands,soilWater);
 const ground=allocate(demands.map((d,i)=>(d-soil[i])*plants[i].access),groundWater);
 const draw=demands.map((d,i)=>Math.min(stores[i],Math.max(0,d-soil[i]-ground[i])));
 const refill=allocate(plants.map((p,i)=>Math.max(0,(p.waterCapacity??0)*p.cover-stores[i]+draw[i])),Math.max(0,soilWater-sum(soil)));
 const rows=plants.map((p,i)=>{
 const satisfaction=demands[i]?Math.min(1,(soil[i]+ground[i]+draw[i])/demands[i]):0;
 // Optional drought tolerance reduces mortality, not water demand or water use.
 const stress=Math.max(0,1-satisfaction-(p.droughtTolerance??0))/(1-(p.droughtTolerance??0));
 const basal=p.basalMortality??0;
 if(!valid(basal))throw RangeError('basal mortality');
 const loss=p.cover*(-Math.expm1(-(p.mortality*stress*activity[i]+basal)*dt));
 const bank=p.seedBank;
 if(bank!==undefined&&(![bank,p.seedDecay,p.seedProduction,p.germinationRate,p.germinationThreshold].every(valid)||p.germinationThreshold>=1))throw RangeError('seed bank');
 const decay=bank===undefined?0:bank*(-Math.expm1(-p.seedDecay*dt));
 const available=bank===undefined?0:bank-decay;
 const moisture=Math.max(0,(seedMoisture-(p.germinationThreshold??0))/(1-(p.germinationThreshold??0)));
 const germination=bank===undefined?0:available*(-Math.expm1(-p.germinationRate*moisture*dt));
 const growth=p.growth*p.cover*activity[i]*Math.max(0,satisfaction-p.cost)+(bank===undefined?p.seedRate*seedMoisture:germination/dt);
 return {...p,...(p.dormancyThreshold===undefined?{}:{activity:activityState[i].end}),soilUptake:soil[i]+refill[i],groundUptake:ground[i],satisfaction,loss,growthRate:growth,...(bank===undefined?{}:{seedDecayLoss:decay,germination,seedProductionGain:p.seedProduction*p.cover*activity[i]*satisfaction*dt})};
 });
 const vacant=Math.max(0,1-total+sum(rows.map(p=>p.loss)));
 const rate=sum(rows.map(p=>p.growthRate));
 const potentialGain=vacant*(-Math.expm1(-rate*dt));
 const factor=growthLimit?growthLimit(rows.map(p=>rate?potentialGain*p.growthRate/rate:0),rows.map(p=>p.loss)):1;
 if(!valid(factor)||factor>1)throw RangeError('growth limit');
 const gain=potentialGain*factor;
 let released=0;
 const next=rows.map((p,i)=>{const cover=p.cover-p.loss+(rate?gain*p.growthRate/rate:0);const remaining=stores[i]-draw[i]+refill[i];const afterDeath=remaining*(p.cover>0?Math.max(0,1-p.loss/p.cover):1);const bodyWater=Math.min(afterDeath,(p.waterCapacity??0)*cover);released+=remaining-bodyWater;return {...p,cover,...(p.waterCapacity===undefined?{}:{bodyWater}),...(p.seedBank===undefined?{}:{seedBank:p.seedBank-p.seedDecayLoss-p.germination+p.seedProductionGain})};});
 return {plants:next,soilWater:Math.max(0,soilWater-sum(soil)-sum(refill))+released,groundWater:Math.max(0,groundWater-sum(ground)),transpiration:sum(soil)+sum(ground)+sum(draw),bodyWaterRelease:released};
}
