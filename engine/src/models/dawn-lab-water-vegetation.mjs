// Cover is dimensionless; transpiration is observed mm, not additional water use.
export function waterVegetationStep(cover,transpiration,pet,dt,{growth=1,mortality=1,maintenance=.25,seedRate=.001,seedMoisture=0}={}){
 if(![cover,transpiration,pet,dt,growth,mortality,maintenance,seedRate,seedMoisture].every(v=>Number.isFinite(v)&&v>=0)||cover>1||maintenance>=1||seedMoisture>1||dt<=0)throw RangeError('vegetation inputs');
 const demand=cover*pet*dt;
 const satisfaction=demand>0?Math.min(1,transpiration/demand):0;
 const favorable=Math.max(0,(satisfaction-maintenance)/(1-maintenance));
 const gain=(1-cover)*(-Math.expm1(-(growth*cover*favorable+seedRate*seedMoisture)*dt));
 const loss=cover*(-Math.expm1(-mortality*(1-satisfaction)*dt));
 return {cover:Math.max(0,Math.min(1,cover+gain-loss)),satisfaction,gain,loss};
}
