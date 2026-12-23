import {poolNames} from './dawn-lab-organic-pools.mjs';
// Independent integrated kernel. All elemental stocks kg/m2; O2 kg/m2.
// Start-of-step substrate demands; proportional shared substrate and growth allocation.
export function microbialCommunityStep(s,{dt,moisture=1,mortality=.2}={}){
 const valid=v=>Number.isFinite(v)&&v>=0,keys=['C','N','P'],names=['decomposer','ammonia','nitrite','denitrifier'];
 if(![dt,moisture,mortality,...names.map(k=>s.biomass[k]),...['ammonium','nitrite','nitrate','phosphate','co2','oxygen','atmosphere'].map(k=>s[k]),...poolNames.flatMap(p=>keys.map(k=>s.pools[p][k]))].every(valid)||!dt||moisture>1)throw RangeError('community inputs');
 const next={...s,biomass:{...s.biomass},pools:Object.fromEntries(poolNames.map(p=>[p,{...s.pools[p]}]))};
 const b=s.biomass, sat=(x,h)=>x/(h+x), cap=(stock,demand)=>demand?Math.min(1,stock/demand):1;
 const d=poolNames.map((p,i)=>Math.min(s.pools[p].C,[8,2,.1,.001][i]*b.decomposer*moisture*sat(s.pools[p].C,.01)*dt));
 let a=Math.min(s.ammonium,20*b.ammonia*moisture*sat(s.ammonium,.001)*dt);
 let n=Math.min(s.nitrite,20*b.nitrite*moisture*sat(s.nitrite,.001)*dt);
 let z=Math.min(s.nitrate,20*b.denitrifier*moisture*sat(s.nitrate,.001)*sat(s.pools.labile.C,.01)*.001/(.001+s.oxygen)*dt);
 // Reserve carbon for both denitrifier respiration and potential biomass.
 const cost=15/14,zy=.08;
 const cf=cap(s.pools.labile.C,d[0]+z*(cost+zy));d[0]*=cf;z*=cf;
 const of=cap(s.oxygen,d.reduce((x,y)=>x+y,0)*32/12+a*48/14+n*16/14);
 for(let i=0;i<4;i++)d[i]*=of;a*=of;n*=of;
 const release={C:0,N:0,P:0};
 for(let i=0;i<4;i++){const p=poolNames[i],f=s.pools[p].C?d[i]/s.pools[p].C:0;for(const k of keys){const v=s.pools[p][k]*f;next.pools[p][k]-=v;release[k]+=v;}}
 // Denitrifier consumes composition-preserving labile organic matter; unused N/P mineralized.
 const dc=z*(cost+zy),df=s.pools.labile.C?dc/s.pools.labile.C:0;
 const dn=s.pools.labile.N*df,dp=s.pools.labile.P*df;
 next.pools.labile.C-=dc;next.pools.labile.N-=dn;next.pools.labile.P-=dp;
 const demands=[release.C*.4,a*.08,n*.04,z*zy];
 const total=demands.reduce((x,y)=>x+y,0);
 const auto=demands[1]+demands[2];
 const carbonFactor=cap(s.co2,auto);demands[1]*=carbonFactor;demands[2]*=carbonFactor;
 const sum=demands.reduce((x,y)=>x+y,0);
 const availableN=s.ammonium-a+release.N+dn,availableP=s.phosphate+release.P+dp;
 const gf=Math.min(cap(availableN,sum*.1),cap(availableP,sum*.01));
 const g=demands.map(v=>v*gf),growth=g.reduce((x,y)=>x+y,0);
 next.ammonium=Math.max(0,availableN-growth*.1);next.phosphate=Math.max(0,availableP-growth*.01);
 next.nitrite=s.nitrite+a-n;next.nitrate=s.nitrate+n-z;next.atmosphere+=z;
 const resp=release.C-g[0],denResp=z*cost;
 // Unused reserved denitrifier carbon returns to labile pool as carbon-only residue.
 next.pools.labile.C+=z*zy-g[3];
 next.co2+=resp+denResp-g[1]-g[2];
 next.oxygen=Math.max(0,s.oxygen-resp*32/12-a*48/14-n*16/14);
 for(let i=0;i<4;i++){const k=names[i],death=b[k]*(-Math.expm1(-mortality*dt));next.biomass[k]=b[k]-death+g[i];next.pools.labile.C+=death;next.pools.labile.N+=death*.1;next.pools.labile.P+=death*.01;}
 const stocks=x=>{const B=names.reduce((v,k)=>v+x.biomass[k],0),p=k=>poolNames.reduce((v,q)=>v+x.pools[q][k],0);return {C:p('C')+B+x.co2,N:p('N')+B*.1+x.ammonium+x.nitrite+x.nitrate+x.atmosphere,P:p('P')+B*.01+x.phosphate};};
 const before=stocks(s),after=stocks(next);
 return {state:next,flux:{decomposition:release.C,ammoniaOxidation:a,nitriteOxidation:n,denitrification:z},growth:g,residual:Object.fromEntries(keys.map(k=>[k,before[k]-after[k]]))};
}
