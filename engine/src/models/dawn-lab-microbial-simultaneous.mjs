import {allocateResources as allocate} from './dawn-lab-resource-allocation.mjs';
import {poolNames} from './dawn-lab-organic-pools.mjs';
// Experimental two-stage kernel; elemental kg/m2, oxygen kg O2/m2.
export function simultaneousMicrobialStep(s,{dt,moisture=1,mortality=.2,fixation=true,plantGrowthDemand=0,oxygenActivity=s.oxygen,oxygenBudgets=null,growthOxygenBudgets=null}={}){
 const names=['decomposer','ammonia','nitrite','denitrifier','fixer','solubilizer'], b=s.biomass, sat=(x,h)=>x/(h+x), o=32/12;
 if(![dt,moisture,mortality,plantGrowthDemand,oxygenActivity,...names.map(k=>b[k]??0)].every(x=>Number.isFinite(x)&&x>=0)||!dt||moisture>1)throw RangeError('inputs');
 const next={...s,biomass:{...b},pools:Object.fromEntries(poolNames.map(k=>[k,{...s.pools[k]}]))};
 const stock={...Object.fromEntries(poolNames.map(k=>[k,s.pools[k].C])),oxygen:s.oxygen,ammonium:s.ammonium,nitrite:s.nitrite,nitrate:s.nitrate,n2:s.atmosphere,mineral:s.phosphorus?.mineral??0,sorbed:s.phosphorus?.sorbed??0};
 const req=[],add=(id,demand)=>req.push({id,demand});
 for(const [i,k] of poolNames.entries()){const d=[8,2,.1,.001][i]*(b.decomposer??0)*moisture*sat(stock[k],.01)*dt;add('dec:'+k,{[k]:d,oxygen:d*o});}
 const a=20*(b.ammonia??0)*moisture*sat(s.ammonium,.001)*dt,n=20*(b.nitrite??0)*moisture*sat(s.nitrite,.001)*dt,z=20*(b.denitrifier??0)*moisture*sat(s.nitrate,.001)*sat(stock.labile,.01)*.001/(.001+oxygenActivity)*dt;
 add('ammonia',{ammonium:a,oxygen:a*48/14});add('nitrite',{nitrite:n,oxygen:n*16/14});add('denitrifier',{nitrate:z,labile:z*15/14});
 const f=fixation?2*(b.fixer??0)*moisture*sat(oxygenActivity,.001)*.01/(.01+oxygenActivity)*dt/(1+s.ammonium/.001):0;
 add('fixer',{n2:f,labile:f*6,oxygen:f*6*o});
 const accessible=stock.sorbed+.1*stock.mineral,m=2*(b.solubilizer??0)*moisture*dt*sat(accessible,.01)/(1+s.phosphate/.001),mf=accessible?.1*stock.mineral/accessible:0;
 add('solubilizer',{mineral:m*mf,sorbed:m*(1-mf),labile:m*10,oxygen:m*10*o});
 // Optional reaction-specific oxygen ceilings; unused oxygen remains in stock.
 if(oxygenBudgets){
  for(const row of req){
   if(!('oxygen' in row.demand))continue;
   const cap=oxygenBudgets[row.id]??0;
   if(!Number.isFinite(cap)||cap<0)throw RangeError('oxygen budget');
   const fraction=row.demand.oxygen?Math.min(1,cap/row.demand.oxygen):1;
   for(const k of Object.keys(row.demand))row.demand[k]*=fraction;
  }
 }
 const allocation=allocate(stock,req),u=Object.fromEntries(allocation.allocations.map(r=>[r.id,r.used])),rem=allocation.remaining;
 let dec=0,releaseN=0,releaseP=0;
 for(const k of poolNames){const d=u['dec:'+k][k],fraction=stock[k]?d/stock[k]:0;dec+=d;releaseN+=s.pools[k].N*fraction;releaseP+=s.pools[k].P*fraction;next.pools[k].N*=1-fraction;next.pools[k].P*=1-fraction;next.pools[k].C=rem[k];}
 const aa=u.ammonia.ammonium,nn=u.nitrite.nitrite,zz=u.denitrifier.nitrate,ff=u.fixer.n2,mm=u.solubilizer.mineral+u.solubilizer.sorbed;
 next.ammonium=rem.ammonium+releaseN+ff;next.nitrite=rem.nitrite+aa;next.nitrate=rem.nitrate+nn;next.atmosphere=rem.n2+zz;next.phosphate+=releaseP+mm;
 next.co2+=u.denitrifier.labile+u.fixer.labile+u.solubilizer.labile;next.oxygen=rem.oxygen;
 if(s.phosphorus)next.phosphorus={mineral:rem.mineral,sorbed:rem.sorbed};
 // Growth uses products of reaction stage, but no growth products are reused.
 // Decomposer growth uses released carbon; denitrifier uses labile carbon; autotrophs use CO2.
 const g=[dec*.4,aa*.08,nn*.04,zz*.08,fixation?2*(b.fixer??0)*moisture*dt*.2:0, s.phosphorus?2*(b.solubilizer??0)*moisture*dt*.2:0];
 const gs={released:dec,labile:next.pools.labile.C,co2:next.co2,oxygen:next.oxygen,N:next.ammonium,P:next.phosphate};
 const plantN=Math.min(next.nitrate,plantGrowthDemand*.025*.5);
 gs.nitrate=next.nitrate;
 const growthRequests=[...names.map((id,i)=>({id,demand:{N:g[i]*.1,P:g[i]*.01,...(i===0?{released:g[i]}:i===1||i===2?{co2:g[i]}:i>=4?{labile:g[i]*5,oxygen:g[i]*4*o}:{labile:g[i]})}})),{id:'plant',demand:{N:plantGrowthDemand*.025-plantN,nitrate:plantN,P:plantGrowthDemand*.002}}];
 if(growthOxygenBudgets)for(const row of growthRequests){if(!('oxygen' in row.demand))continue;const cap=growthOxygenBudgets[row.id]??0;if(!Number.isFinite(cap)||cap<0)throw RangeError('growth oxygen budget');const fraction=row.demand.oxygen?Math.min(1,cap/row.demand.oxygen):1;for(const k of Object.keys(row.demand))row.demand[k]*=fraction;}
 const ga=allocate(gs,growthRequests);
 next.nitrate=ga.remaining.nitrate;next.ammonium=ga.remaining.N;next.phosphate=ga.remaining.P;next.co2=ga.remaining.co2+ga.remaining.released;next.oxygen=ga.remaining.oxygen;next.pools.labile.C=ga.remaining.labile;
 let plantGrowth=0;
 for(const row of ga.allocations){if(row.id==='plant'){plantGrowth=plantGrowthDemand*row.fraction;continue;}const i=names.indexOf(row.id),growth=row.used.N/.1,death=(b[row.id]??0)*(-Math.expm1(-mortality*dt));if(i===0)next.oxygen+=growth*o;if(i>=4)next.co2+=row.used.labile-growth;next.biomass[row.id]=(b[row.id]??0)-death+growth;next.pools.labile.C+=death;next.pools.labile.N+=death*.1;next.pools.labile.P+=death*.01;}
 return {state:next,plantGrowth,flux:{decomposition:dec,ammoniaOxidation:aa,nitriteOxidation:nn,denitrification:zz,fixation:ff,mobilized:mm},allocation, growthAllocation:ga};
}
