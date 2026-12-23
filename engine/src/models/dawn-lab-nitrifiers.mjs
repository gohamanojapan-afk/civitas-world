// Stocks kg element/m2; oxygen kg O2/m2. Rates per year.
// Biomass represented by carbon with fixed N:C and P:C. CO2 carbon is explicit.
export function nitrifierStep(s,{dt,moisture=1,rate=[20,20],half=[.001,.001],yieldC=[.08,.04],mortality=[.2,.2],nRatio=.1,pRatio=.01}={}){
 const valid=x=>Number.isFinite(x)&&x>=0;
 const keys=['ammonium','nitrite','nitrate','organicN','organicC','organicP','phosphate','co2','oxygen'];
 if(!keys.every(k=>valid(s[k]))||s.biomass?.length!==2||![...s.biomass,dt,moisture,nRatio,pRatio,...rate,...half,...yieldC,...mortality].every(valid)||!dt||moisture>1||[rate,half,yieldC,mortality].some(a=>a.length!==2)||half.some(x=>!x))throw RangeError('nitrifier inputs');
 const next={...s,biomass:[...s.biomass]};
 const substrates=['ammonium','nitrite'],products=['nitrite','nitrate'],o2=[48/14,16/14];
 const potential=substrates.map((k,i)=>Math.min(s[k],rate[i]*s.biomass[i]*moisture*s[k]/(half[i]+s[k])*dt));
 const oxygenDemand=potential.reduce((a,v,i)=>a+v*o2[i],0);
 const oxygenFactor=oxygenDemand?Math.min(1,s.oxygen/oxygenDemand):1;
 const flux=potential.map(v=>v*oxygenFactor);
 for(let i=0;i<2;i++){next[substrates[i]]-=flux[i];next[products[i]]+=flux[i];}
 next.oxygen=Math.max(0,s.oxygen-flux.reduce((a,v,i)=>a+v*o2[i],0));
 const growthDemand=flux.map((v,i)=>v*yieldC[i]),total=growthDemand.reduce((a,b)=>a+b,0);
 const factor=total?Math.min(1,next.co2/total,nRatio?next.ammonium/(total*nRatio):1,pRatio?next.phosphate/(total*pRatio):1):1;
 const growth=growthDemand.map(v=>v*factor);
 const death=s.biomass.map((v,i)=>v*(-Math.expm1(-mortality[i]*dt)));
 const g=growth.reduce((a,b)=>a+b,0),d=death.reduce((a,b)=>a+b,0);
 next.co2=Math.max(0,next.co2-g);next.ammonium=Math.max(0,next.ammonium-g*nRatio);next.phosphate=Math.max(0,next.phosphate-g*pRatio);
 next.organicC+=d;next.organicN+=d*nRatio;next.organicP+=d*pRatio;
 next.biomass=s.biomass.map((v,i)=>v-death[i]+growth[i]);
 const stocks=x=>{const b=x.biomass.reduce((a,v)=>a+v,0);return {C:x.co2+x.organicC+b,N:x.ammonium+x.nitrite+x.nitrate+x.organicN+b*nRatio,P:x.phosphate+x.organicP+b*pRatio};};
 const a=stocks(s),b=stocks(next);
 return {state:next,flux,growth,death,oxygenUsed:s.oxygen-next.oxygen,residual:Object.fromEntries(['C','N','P'].map(k=>[k,a[k]-b[k]]))};
}
