// Seasonal forage layer, separate from long-term soil/vegetation potential.
// Live and dead biomass are distinct; turnover is not automatically soil degradation.
export function seasonalForageStep(s,{capacity,moisture,growth=12,senescence=6,decay=1.5},dt){
 if(![s.live,s.dead,capacity,moisture,growth,senescence,decay,dt].every(x=>Number.isFinite(x)&&x>=0)||moisture>1||dt===0)throw RangeError('seasonal forage inputs');
 const target=capacity*moisture;
 const production=Math.max(0,target-s.live)*(-Math.expm1(-growth*dt));
 const senesced=Math.max(0,s.live-target)*(-Math.expm1(-senescence*dt));
 const dead=s.dead+senesced;
 const decomposed=dead*(-Math.expm1(-decay*dt));
 return {live:s.live+production-senesced,dead:dead-decomposed,production,senesced,decomposed};
}
export function seasonalForageRun({capacity=100,years=100,stepsPerYear=48,moisture=t=>{const m=t%1;return m>=5/12&&m<9/12?1:0},growth=12,senescence=6,decay=1.5}={}){
 if(!Number.isSafeInteger(years)||years<1||!Number.isSafeInteger(stepsPerYear)||stepsPerYear<1||years*stepsPerYear>1000000)throw RangeError('duration');
 let s={live:0,dead:0};const annual=[];let rows=[];
 for(let i=0;i<years*stepsPerYear;i++){
  const m=moisture(i/stepsPerYear),n=seasonalForageStep(s,{capacity,moisture:m,growth,senescence,decay},1/stepsPerYear);
  const residual=s.live+s.dead+n.production-n.decomposed-n.live-n.dead;
  rows.push({...n,moisture:m,residual});s=n;
  if((i+1)%stepsPerYear===0){annual.push({year:(i+1)/stepsPerYear,production:rows.reduce((a,b)=>a+b.production,0),peak:Math.max(...rows.map(x=>x.live)),minimum:Math.min(...rows.map(x=>x.live)),peakPhase:(rows.findIndex(x=>x.live===Math.max(...rows.map(y=>y.live)))+1)/stepsPerYear,maxResidual:Math.max(...rows.map(x=>Math.abs(x.residual))),closing:{live:s.live,dead:s.dead},samples:rows});rows=[];}
 }
 return annual;
}
