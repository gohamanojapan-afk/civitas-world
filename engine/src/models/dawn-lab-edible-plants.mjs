// Isolated integrated plant pools. kg DM/ha, kg N/ha, years.
// Litter nitrogen tracked independently because tissue concentrations differ.
export function ediblePlantStep(s,p,dt){
 const {grassCapacity=600,woodCapacity=2000,moisture=1,inputRate=0,lossRate=0,disturbance=0}=p;
 const keys=['grass','wood','leaf','dryGrass','litter','litterN','mineral','soil'];
 if(![...keys.map(k=>s[k]),grassCapacity,woodCapacity,moisture,inputRate,lossRate,disturbance,dt].every(x=>Number.isFinite(x)&&x>=0)||s.soil>1||moisture>1||dt<=0)throw RangeError('inputs');
 const q=[.015,.003,.02],f=r=>-Math.expm1(-r*dt);
 const old=[s.grass,s.wood,s.leaf];
 const target=[grassCapacity*s.soil*moisture,woodCapacity*s.soil,s.wood*.12*(.3+.7*moisture)];
 const deaths=[Math.max(0,old[0]-target[0])*f(6),old[1]*f(.02),Math.max(0,old[2]-target[2])*f(4)];
 const potential=target.map((t,i)=>Math.max(0,t-old[i])*f([12,.15*moisture,8][i]));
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
