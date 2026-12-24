// Stocks kg elemental C,N,P per m2; oxygen kg O2. Aerobic heterotrophic guild.
// Effective mobilization cost includes acid production and respiration; no explicit pH chemistry.
export function phosphorusSolubilizationStep(s,{dt,moisture=1,rate=2,carbonCost=10,yieldFraction=.2,growthUptakeRate=2,mortality=.2,mineralAccess=.1}={}){
 const keys=['mineral','sorbed','dissolved','labileC','co2','oxygen','ammonium','biomass','deadC','deadN','deadP'];
 if(![...keys.map(k=>s[k]),dt,moisture,rate,carbonCost,yieldFraction,growthUptakeRate,mortality,mineralAccess].every(v=>Number.isFinite(v)&&v>=0)||!dt||!carbonCost||moisture>1||yieldFraction>=1||mineralAccess>1)throw RangeError('solubilization inputs');
 const accessible=s.sorbed+mineralAccess*s.mineral;
 const potential=rate*s.biomass*moisture*dt*(accessible/(.01+accessible))/(1+s.dissolved/.001);
 const mobilized=Math.min(potential,accessible,s.labileC/carbonCost,s.oxygen/(carbonCost*32/12));
 const fromMineral=accessible?mobilized*(mineralAccess*s.mineral/accessible):0,fromSorbed=mobilized-fromMineral;
 const mobilizationCost=mobilized*carbonCost;
 // Separate carbon budget for growth; unused growth substrate remains in soil.
 const growthBudget=Math.min(Math.max(0,s.labileC-mobilizationCost),growthUptakeRate*s.biomass*moisture*dt,Math.max(0,s.oxygen-mobilizationCost*32/12)/(32/12));
 const growth=Math.min(growthBudget*yieldFraction,s.ammonium/.1,(s.dissolved+mobilized)/.01);
 const growthCost=yieldFraction?growth/yieldFraction:0;
 const consumed=mobilizationCost+growthCost;
 const respiration=consumed-growth,death=s.biomass*(-Math.expm1(-mortality*dt));
 const state={...s,mineral:Math.max(0,s.mineral-fromMineral),sorbed:Math.max(0,s.sorbed-fromSorbed),dissolved:Math.max(0,s.dissolved+mobilized-growth*.01),labileC:Math.max(0,s.labileC-consumed),co2:s.co2+respiration,oxygen:Math.max(0,s.oxygen-respiration*32/12),ammonium:Math.max(0,s.ammonium-growth*.1),biomass:s.biomass-death+growth,deadC:s.deadC+death,deadN:s.deadN+death*.1,deadP:s.deadP+death*.01};
 const total=x=>({C:x.labileC+x.co2+x.biomass+x.deadC,N:x.ammonium+x.biomass*.1+x.deadN,P:x.mineral+x.sorbed+x.dissolved+x.biomass*.01+x.deadP});
 const a=total(s),b=total(state);
 return {state,mobilized,fromMineral,fromSorbed,consumed,mobilizationCost,growthCost,growth,respiration,residual:Object.fromEntries(['C','N','P'].map(k=>[k,a[k]-b[k]]))};
}
