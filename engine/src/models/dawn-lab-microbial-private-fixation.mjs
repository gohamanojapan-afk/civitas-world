import {allocateResources} from './dawn-lab-resource-allocation.mjs';
import {maintenancePathways} from './dawn-lab-microbial-maintenance-pathways.mjs';
// Alternative growth stage: fixation is a private N source, paid only for realized growth.
export function privateFixationGrowthStep(s,{dt,maintenance,rate=.2,carbonCost=8,maxGrowthRate=1,energyCost=2,oxygenHalf=.001,oxygenInhibition=.01,nitrogenHalf=.001}){
 if(![dt,rate,carbonCost,maxGrowthRate,energyCost,oxygenHalf,oxygenInhibition,nitrogenHalf].every(v=>Number.isFinite(v)&&v>=0)||!oxygenHalf||!oxygenInhibition||!nitrogenHalf||!carbonCost||!energyCost)throw RangeError('growth inputs');
 const stock=s.resources,names=Object.keys(s.guilds).sort(),rows=[];
 for(const guild of names){
 const g=s.guilds[guild],p=maintenancePathways[guild],m=maintenance.find(x=>x.id===guild+':active');
 if(!p||!m)throw RangeError('guild');
 const potential=m.unmet>1e-15?0:g.active*maxGrowthRate*dt;
 const capacity=guild==='fixer'?g.active*rate*dt*stock.oxygen/(oxygenHalf+stock.oxygen)*oxygenInhibition/(oxygenInhibition+stock.oxygen)*nitrogenHalf/(nitrogenHalf+stock.ammonium):0;
 const privateN=Math.min(.1*potential,capacity,stock.n2);
 for(const [id,v,n] of [[guild,potential-privateN/.1,0],[guild+':fixed',privateN/.1,privateN]]){
 if(id.endsWith(':fixed')&&!n)continue;
 const demand=Object.fromEntries(Object.entries(p.inputs).map(([k,q])=>[k,q*energyCost*v]));
 const carbon=['ammonia','nitrite'].includes(guild)?'co2':'labileC';
 demand[carbon]=(demand[carbon]??0)+v;
 demand.ammonium=(demand.ammonium??0)+.1*v-n;demand.phosphate=.01*v;
 if(n){demand.n2=n;demand.labileC+=n*carbonCost;demand.oxygen+=n*carbonCost*32/12;}
 rows.push({id,guild,v,n,demand,p});
 }}
 rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const z=allocateResources(stock,rows.map(({id,demand})=>({id,demand}))),resources={...z.remaining},guilds=Object.fromEntries(names.map(k=>[k,{...s.guilds[k]}])),growth=Object.fromEntries(names.map(k=>[k,0]));let fixed=0;
 for(let i=0;i<rows.length;i++){const r=rows[i],f=z.allocations[i].fraction,v=r.v*f,n=r.n*f;
 for(const [k,q] of Object.entries(r.p.outputs))resources[k]+=q*energyCost*v;
 resources.co2+=n*carbonCost;fixed+=n;guilds[r.guild].active+=v;growth[r.guild]+=v;}
 return {state:{...s,resources,guilds},growth,fixed};
}
