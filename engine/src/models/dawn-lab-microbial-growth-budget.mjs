import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {maintenancePathways} from './dawn-lab-microbial-maintenance-pathways.mjs';
// Input is post-maintenance state. Growth uses remaining stocks only.
// Provisional reaction extent per kg biomass C; no growth in dormant biomass.
export function growthBudgetStep(s,{dt,maintenance,maxGrowthRate=1,energyCost=2,privateFixation=0,fixationCarbonCost=8}){
 if(![dt,maxGrowthRate,energyCost,privateFixation,fixationCarbonCost].every(v=>Number.isFinite(v)&&v>=0)||!energyCost||privateFixation>1||!fixationCarbonCost)throw RangeError('growth inputs');
 const stock=s.resources, names=Object.keys(s.guilds).sort(), rows=names.map(guild=>{
  const p=maintenancePathways[guild],g=s.guilds[guild],m=maintenance.find(x=>x.id===guild+':active');
  if(!p||!m||![g.active,g.dormant,m.unmet].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('growth guild');
  const potential=m.unmet>1e-15?0:g.active*maxGrowthRate*dt;
  const demand=Object.fromEntries(Object.entries(p.inputs).map(([k,v])=>[k,v*energyCost*potential]));
  const carbon=['ammonia','nitrite'].includes(guild)?'co2':'labileC';
  demand[carbon]=(demand[carbon]??0)+potential;
  const privateN=guild==='fixer'?.1*potential*privateFixation:0;
  demand.ammonium=(demand.ammonium??0)+.1*potential-privateN;
  if(privateN){demand.n2=privateN;demand.labileC+=privateN*fixationCarbonCost;demand.oxygen+=privateN*fixationCarbonCost*32/12;}
  demand.phosphate=.01*potential;
  return {id:guild,potential,demand,p,privateN};
 });
 const z=allocateResources(stock,rows.map(({id,demand})=>({id,demand}))),resources={...z.remaining},guilds={...s.guilds},growth={};let fixed=0;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],v=r.potential*z.allocations[i].fraction;
  for(const [k,q] of Object.entries(r.p.outputs))resources[k]+=q*energyCost*v;
  const n=r.privateN*z.allocations[i].fraction;fixed+=n;resources.co2+=n*fixationCarbonCost;
  guilds[r.id]={...guilds[r.id],active:guilds[r.id].active+v};growth[r.id]=v;
 }
 return {state:{...s,resources,guilds},growth,fixed};
}
