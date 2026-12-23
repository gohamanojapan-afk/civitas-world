import {poolNames} from './dawn-lab-organic-pools.mjs';
// kg elemental C,N,P/m2; oxygen kg O2/m2. CH2O-equivalent aerobic respiration.
export function decomposerStep(s,{dt,moisture=1,rates=[8,2,.1,.001],half=.01,yieldC=.4,mortality=.2,nRatio=.1,pRatio=.01}={}){
 const valid=v=>Number.isFinite(v)&&v>=0,keys=['C','N','P'];
 if(![dt,moisture,...rates,half,yieldC,mortality,nRatio,pRatio,s.biomass,s.ammonium,s.phosphate,s.co2,s.oxygen].every(valid)||!dt||!half||moisture>1||yieldC>1||rates.length!==4||!poolNames.every(p=>s.pools[p]&&keys.every(k=>valid(s.pools[p][k]))))throw RangeError('decomposer inputs');
 const next={...s,pools:Object.fromEntries(poolNames.map(p=>[p,{...s.pools[p]}]))};
 const potential=poolNames.map((p,i)=>Math.min(s.pools[p].C,rates[i]*s.biomass*moisture*s.pools[p].C/(half+s.pools[p].C)*dt));
 // Conservative oxygen cap assumes all consumed C could be respired.
 const sum=potential.reduce((a,b)=>a+b,0),factor=sum?Math.min(1,s.oxygen/(sum*32/12)):1;
 const consumed=potential.map(v=>v*factor),release={C:0,N:0,P:0};
 for(let i=0;i<poolNames.length;i++){
  const p=poolNames[i],f=s.pools[p].C?consumed[i]/s.pools[p].C:0;
  for(const k of keys){const v=s.pools[p][k]*f;next.pools[p][k]-=v;release[k]+=v;}
 }
 const growth=Math.min(release.C*yieldC,nRatio?(s.ammonium+release.N)/nRatio:Infinity,pRatio?(s.phosphate+release.P)/pRatio:Infinity);
 const death=s.biomass*(-Math.expm1(-mortality*dt)),respired=release.C-growth;
 next.biomass=s.biomass-death+growth;
 next.ammonium=Math.max(0,s.ammonium+release.N-growth*nRatio);
 next.phosphate=Math.max(0,s.phosphate+release.P-growth*pRatio);
 next.co2+=respired;next.oxygen=Math.max(0,s.oxygen-respired*32/12);
 next.pools.labile.C+=death;next.pools.labile.N+=death*nRatio;next.pools.labile.P+=death*pRatio;
 const stocks=x=>({C:x.co2+x.biomass+poolNames.reduce((a,p)=>a+x.pools[p].C,0),N:x.ammonium+x.biomass*nRatio+poolNames.reduce((a,p)=>a+x.pools[p].N,0),P:x.phosphate+x.biomass*pRatio+poolNames.reduce((a,p)=>a+x.pools[p].P,0)});
 const a=stocks(s),b=stocks(next);
 return {state:next,consumed,growth,death,respired,netMineralN:next.ammonium-s.ammonium,netMineralP:next.phosphate-s.phosphate,residual:Object.fromEntries(keys.map(k=>[k,a[k]-b[k]]))};
}
