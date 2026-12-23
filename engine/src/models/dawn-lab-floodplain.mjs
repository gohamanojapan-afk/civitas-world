// Detached floodplain/depression exchange, volumes m3, area km2, rates/year.
export function floodplainStep(s,p,dt){
 const {input=0,channelCapacity,basinCapacity,area,channelRate=6,returnRate=1,infiltrationRate=.5,evaporationMM=500}=p;
 if(![s.channel,s.basin,input,channelCapacity,basinCapacity,area,channelRate,returnRate,infiltrationRate,evaporationMM,dt].every(v=>Number.isFinite(v)&&v>=0)||!dt||!area||!basinCapacity)throw RangeError('floodplain inputs');
 let channel=s.channel+input,basin=s.basin;
 const flood=Math.max(0,channel-channelCapacity);channel-=flood;basin+=flood;
 const spill=Math.max(0,basin-basinCapacity);basin-=spill;
 const wetFraction=Math.sqrt(basin/basinCapacity);
 const evaporation=Math.min(basin,evaporationMM*area*1000*wetFraction*dt);basin-=evaporation;
 const infiltration=basin*(-Math.expm1(-infiltrationRate*dt));basin-=infiltration;
 const back=Math.min(basin*(-Math.expm1(-returnRate*dt)),Math.max(0,channelCapacity-channel));basin-=back;channel+=back;
 const discharge=channel*(-Math.expm1(-channelRate*dt));channel-=discharge;
 return {state:{channel,basin},flood,spill,evaporation,infiltration,back,discharge,wetFraction:Math.sqrt(basin/basinCapacity),residual:s.channel+s.basin+input-channel-basin-spill-evaporation-infiltration-discharge};
}
