// kg elemental C,N,P/m2; oxygen kg O2/m2; effective annual rates.
// Complete denitrification lumped to N2; CH2O oxidation requires 15/14 kg C per kg nitrate-N.
export function denitrifierStep(s,{dt,moisture=1,rate=20,halfN=.001,halfC=.01,oxygenHalf=.001,yieldC=.08,mortality=.2,nRatio=.1,pRatio=.01}={}){
 const keys=['nitrate','ammonium','atmosphere','labileC','co2','organicC','organicN','organicP','phosphate','oxygen','biomass'];
 const valid=v=>Number.isFinite(v)&&v>=0;
 if(!keys.every(k=>valid(s[k]))||![dt,moisture,rate,halfN,halfC,oxygenHalf,yieldC,mortality,nRatio,pRatio].every(valid)||!dt||moisture>1||!halfN||!halfC||!oxygenHalf)throw RangeError('denitrifier inputs');
 const carbonCost=15/14;
 const potential=rate*s.biomass*moisture*oxygenHalf/(oxygenHalf+s.oxygen)*s.nitrate/(halfN+s.nitrate)*s.labileC/(halfC+s.labileC)*dt;
 const flux=Math.min(s.nitrate,s.labileC/carbonCost,potential);
 const respired=flux*carbonCost;
 const growth=Math.min(flux*yieldC,Math.max(0,s.labileC-respired),nRatio?s.ammonium/nRatio:Infinity,pRatio?s.phosphate/pRatio:Infinity);
 const death=s.biomass*(-Math.expm1(-mortality*dt));
 const next={...s,nitrate:Math.max(0,s.nitrate-flux),atmosphere:s.atmosphere+flux,labileC:Math.max(0,s.labileC-respired-growth),co2:s.co2+respired,ammonium:Math.max(0,s.ammonium-growth*nRatio),phosphate:Math.max(0,s.phosphate-growth*pRatio),biomass:s.biomass-death+growth,organicC:s.organicC+death,organicN:s.organicN+death*nRatio,organicP:s.organicP+death*pRatio};
 const stocks=x=>({C:x.labileC+x.co2+x.organicC+x.biomass,N:x.nitrate+x.ammonium+x.atmosphere+x.organicN+x.biomass*nRatio,P:x.phosphate+x.organicP+x.biomass*pRatio});
 const a=stocks(s),b=stocks(next);
 return {state:next,flux,growth,death,respired,residual:Object.fromEntries(['C','N','P'].map(k=>[k,a[k]-b[k]]))};
}
