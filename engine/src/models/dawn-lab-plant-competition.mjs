// Standalone competition kernel. Water quantities are mm per step.
// Simultaneous proportional allocation avoids ordering advantages.
export function plantCompetitionStep(plants,{soilWater,groundWater,pet,dt,seedMoisture=0}){
 const valid=x=>Number.isFinite(x)&&x>=0;
 if(![soilWater,groundWater,pet,dt,seedMoisture].every(valid)||dt===0||seedMoisture>1||!plants.length)throw RangeError('water inputs');
 const total=plants.reduce((s,p)=>s+p.cover,0);
 if(total>1+1e-12||plants.some(p=>![p.cover,p.access,p.cost,p.growth,p.mortality,p.seedRate].every(valid)||p.access>1||p.cost>1||!valid(p.droughtTolerance??0)||(p.droughtTolerance??0)>=1))throw RangeError('plant inputs');
 const demands=plants.map(p=>p.cover*pet*dt);
 const sum=a=>a.reduce((s,v)=>s+v,0);
 const allocate=(d,stock)=>{const t=sum(d);return d.map(v=>t? v*Math.min(1,stock/t):0);};
 const soil=allocate(demands,soilWater);
 const ground=allocate(demands.map((d,i)=>(d-soil[i])*plants[i].access),groundWater);
 const rows=plants.map((p,i)=>{
 const satisfaction=demands[i]?Math.min(1,(soil[i]+ground[i])/demands[i]):0;
 // Optional drought tolerance reduces mortality, not water demand or water use.
 const stress=Math.max(0,1-satisfaction-(p.droughtTolerance??0))/(1-(p.droughtTolerance??0));
 const loss=p.cover*(-Math.expm1(-p.mortality*stress*dt));
 const growth=p.growth*p.cover*Math.max(0,satisfaction-p.cost)+p.seedRate*seedMoisture;
 return {...p,soilUptake:soil[i],groundUptake:ground[i],satisfaction,loss,growth};
 });
 const vacant=Math.max(0,1-total+sum(rows.map(p=>p.loss)));
 const rate=sum(rows.map(p=>p.growth));
 const gain=vacant*(-Math.expm1(-rate*dt));
 return {plants:rows.map(p=>({...p,cover:p.cover-p.loss+(rate?gain*p.growth/rate:0)})),soilWater:Math.max(0,soilWater-sum(soil)),groundWater:Math.max(0,groundWater-sum(ground)),transpiration:sum(soil)+sum(ground)};
}
