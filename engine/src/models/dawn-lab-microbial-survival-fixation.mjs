// Provisional free-living aerobic fixation; oxygen stock proxy, not concentration.
export function survivalFixationStep(s,{dt,maintenance,rate=.2,carbonCost=8,oxygenHalf=.001,oxygenInhibition=.01,nitrogenHalf=.001}){
 const b=s.guilds.fixer?.active??0,r=s.resources,m=maintenance.find(x=>x.id==='fixer:active');
 if(![dt,rate,carbonCost,oxygenHalf,oxygenInhibition,nitrogenHalf,b,r.n2,r.ammonium,r.oxygen,r.labileC,r.co2].every(v=>Number.isFinite(v)&&v>=0)||![carbonCost,oxygenHalf,oxygenInhibition,nitrogenHalf].every(v=>v>0))throw RangeError('fixation inputs');
 const potential=m&&m.unmet<=1e-15?b*rate*dt*r.oxygen/(oxygenHalf+r.oxygen)*oxygenInhibition/(oxygenInhibition+r.oxygen)*nitrogenHalf/(nitrogenHalf+r.ammonium):0;
 const fixed=Math.min(potential,r.n2,r.labileC/carbonCost,r.oxygen/(carbonCost*32/12));
 const carbon=fixed*carbonCost;
 return {state:{...s,resources:{...r,n2:r.n2-fixed,ammonium:r.ammonium+fixed,labileC:r.labileC-carbon,co2:r.co2+carbon,oxygen:Math.max(0,r.oxygen-carbon*32/12)}},fixed,carbon};
}
