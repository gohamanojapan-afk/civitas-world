import {growthBudgetStep} from './dawn-lab-microbial-growth-budget.mjs';
// Cheap shared nitrogen first; fixation only fills unrealized fixer growth.
export function privateFixationGrowthStep(s,{dt,maintenance,rate=.2,carbonCost=8,maxGrowthRate=1,energyCost=2,oxygenHalf=.001,oxygenInhibition=.01,nitrogenHalf=.001}){
 if(![dt,rate,carbonCost,maxGrowthRate,energyCost,oxygenHalf,oxygenInhibition,nitrogenHalf].every(v=>Number.isFinite(v)&&v>=0)||![carbonCost,energyCost,oxygenHalf,oxygenInhibition,nitrogenHalf].every(v=>v>0))throw RangeError('fixation inputs');
 const first=growthBudgetStep(s,{dt,maintenance,maxGrowthRate,energyCost});
 const b=s.guilds.fixer.active,m=maintenance.find(x=>x.id==='fixer:active'),r=first.state.resources;
 const gap=Math.max(0,b*maxGrowthRate*dt-first.growth.fixer);
 const capacity=b*rate*dt*r.oxygen/(oxygenHalf+r.oxygen)*oxygenInhibition/(oxygenInhibition+r.oxygen)*nitrogenHalf/(nitrogenHalf+r.ammonium);
 const carbon=1+energyCost+.1*carbonCost,oxygen=(energyCost+.1*carbonCost)*32/12;
 const v=m.unmet>1e-15?0:Math.min(gap,capacity/.1,r.n2/.1,r.labileC/carbon,r.oxygen/oxygen,r.phosphate/.01);
 const fixed=.1*v;
 const resources={...r,n2:Math.max(0,r.n2-fixed),labileC:Math.max(0,r.labileC-carbon*v),oxygen:Math.max(0,r.oxygen-oxygen*v),phosphate:Math.max(0,r.phosphate-.01*v),co2:r.co2+(energyCost+.1*carbonCost)*v};
 return {state:{...first.state,resources,guilds:{...first.state.guilds,fixer:{...first.state.guilds.fixer,active:first.state.guilds.fixer.active+v}}},growth:{...first.growth,fixer:first.growth.fixer+v},fixed};
}
