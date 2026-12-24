// Stocks kg elemental C,N,P per m2; oxygen kg O2.
// Provisional aerobic heterotrophic fixer; oxygen inhibition represents nitrogenase protection limits.
// Fixed N initially enters fixer biomass or ammonium; no external nitrogen input.
export function nitrogenFixationStep(s,{dt,moisture=1,rate=2,carbonCost=6,yieldFraction=.2,growthUptakeRate=2,mortality=.2,oxygenHalf=.001,oxygenInhibition=.01}={}){
 const keys=['n2','labileC','co2','oxygen','ammonium','phosphate','biomass','deadC','deadN','deadP'];
 if(![...keys.map(k=>s[k]),dt,moisture,rate,carbonCost,yieldFraction,growthUptakeRate,mortality,oxygenHalf,oxygenInhibition].every(v=>Number.isFinite(v)&&v>=0)||!dt||!carbonCost||!oxygenHalf||!oxygenInhibition||moisture>1||yieldFraction>=1)throw RangeError('fixation inputs');
 const oxygenFactor=s.oxygen/(oxygenHalf+s.oxygen)*oxygenInhibition/(oxygenInhibition+s.oxygen);
 const potential=rate*s.biomass*moisture*oxygenFactor*dt/(1+s.ammonium/.001);
 const fixed=Math.min(potential,s.n2,s.labileC/carbonCost,s.oxygen/(carbonCost*32/12));
 const fixationCost=fixed*carbonCost;
 const growthBudget=Math.min(Math.max(0,s.labileC-fixationCost),growthUptakeRate*s.biomass*moisture*dt,Math.max(0,s.oxygen-fixationCost*32/12)/(32/12));
 const growth=Math.min(growthBudget*yieldFraction,(fixed+s.ammonium)/.1,s.phosphate/.01);
 const growthCost=yieldFraction?growth/yieldFraction:0;
 const consumed=fixationCost+growthCost;
 const respiration=consumed-growth,death=s.biomass*(-Math.expm1(-mortality*dt));
 const state={...s,n2:s.n2-fixed,labileC:Math.max(0,s.labileC-consumed),co2:s.co2+respiration,oxygen:Math.max(0,s.oxygen-respiration*32/12),ammonium:Math.max(0,s.ammonium+fixed-growth*.1),phosphate:Math.max(0,s.phosphate-growth*.01),biomass:s.biomass-death+growth,deadC:s.deadC+death,deadN:s.deadN+death*.1,deadP:s.deadP+death*.01};
 const total=x=>({C:x.labileC+x.co2+x.biomass+x.deadC,N:x.n2+x.ammonium+x.biomass*.1+x.deadN,P:x.phosphate+x.biomass*.01+x.deadP});
 const a=total(s),b=total(state);
 return {state,fixed,fixationCost,growthCost,growth,respiration,oxygenFactor,residual:Object.fromEntries(['C','N','P'].map(k=>[k,a[k]-b[k]]))};
}
