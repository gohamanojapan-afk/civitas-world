import {maintenanceCommunityStep} from './dawn-lab-microbial-maintenance-community.mjs';
export function survivalCommunityStep(s,{dt,stress={},enterRate=4,wakeRate=4,activeMaintenance=.2,dormantMaintenance=.01,activeMortality=.05,dormantMortality=.005,starvationMortality=2}){
 if(![dt,enterRate,wakeRate,activeMaintenance,dormantMaintenance,activeMortality,dormantMortality,starvationMortality,s.deadC,s.deadN,s.deadP].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('survival inputs');
 const names=Object.keys(s.guilds).sort(),guilds={},requests=[];
 for(const guild of names){
  const {active,dormant}=s.guilds[guild],q=stress[guild]??0;
  if(![active,dormant,q].every(v=>Number.isFinite(v)&&v>=0)||q>1)throw RangeError('guild inputs');
  const a=enterRate*q,b=wakeRate*(1-q),sum=a+b,total=active+dormant;
  const A=sum?active*Math.exp(-sum*dt)+total*b/sum*(-Math.expm1(-sum*dt)):active;
  guilds[guild]={active:A,dormant:Math.max(0,total-A)};
  for(const [phase,rate] of [['active',activeMaintenance],['dormant',dormantMaintenance]])requests.push({id:guild+':'+phase,guild,demand:guilds[guild][phase]*rate*dt});
 }
 const z=maintenanceCommunityStep(s.resources,requests),deadByGuild={};let dead=0;
 for(const guild of names){
  deadByGuild[guild]=0;
  for(const [phase,base] of [['active',activeMortality],['dormant',dormantMortality]]){
   const row=z.results.find(x=>x.id===guild+':'+phase),d=row.supplied+row.unmet;
   const loss=guilds[guild][phase]*(-Math.expm1(-(base+starvationMortality*(d?row.unmet/d:0))*dt));
   guilds[guild][phase]-=loss;dead+=loss;deadByGuild[guild]+=loss;
  }
 }
 return {state:{...s,resources:z.state,guilds,deadC:s.deadC+dead,deadN:s.deadN+.1*dead,deadP:s.deadP+.01*dead},maintenance:z.results,deadByGuild};
}
