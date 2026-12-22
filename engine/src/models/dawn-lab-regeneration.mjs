// Detached grass regeneration model. kg dry matter/ha, kg N/ha, years.
// Root and seed transfers use a common illustrative tissue N fraction.
export function regenerationStep(s,p,dt){
 const {moisture=1,capacity=600,rootCapacity=300,growth=18,rootAllocation=.25,seedAllocation=.05,germination=4,shootTransfer=3,rootDeath=.12,seedDeath=.08,senescence=6,decay=1.5,harvest=0}=p;
 const keys=['shoot','root','seed','litter','mineral'],q=.015;
 if(![...keys.map(k=>s[k]),moisture,capacity,rootCapacity,growth,rootAllocation,seedAllocation,germination,shootTransfer,rootDeath,seedDeath,senescence,decay,harvest,dt].every(x=>Number.isFinite(x)&&x>=0)||!dt||!capacity||!rootCapacity||moisture>1||rootAllocation+seedAllocation>1)throw RangeError('inputs');
 const f=r=>-Math.expm1(-r*dt);
 let {shoot,root,seed,litter,mineral}=s;
 const deadShoot=shoot*f(senescence*(1-moisture)),deadRoot=root*f(rootDeath),deadSeed=seed*f(seedDeath);
 shoot-=deadShoot;root-=deadRoot;seed-=deadSeed;litter+=deadShoot+deadRoot+deadSeed;
 const decomposed=litter*f(decay);litter-=decomposed;mineral+=q*decomposed;
 const sprout=Math.min(seed*f(germination*moisture),Math.max(0,capacity-shoot));seed-=sprout;shoot+=sprout;
 const mobilized=Math.min(root*f(shootTransfer*moisture),Math.max(0,capacity-shoot));root-=mobilized;shoot+=mobilized;
 const potential=shoot*growth*moisture*Math.max(0,1-shoot/capacity)*dt;
 const production=Math.min(potential,mineral/q);
 const toRoot=Math.min(production*rootAllocation,Math.max(0,rootCapacity-root)),toSeed=production*seedAllocation;
 root+=toRoot;seed+=toSeed;shoot+=production-toRoot-toSeed;mineral-=production*q;
 const removed=Math.min(shoot,harvest*dt);shoot-=removed;
 const state={shoot,root,seed,litter,mineral:Math.max(0,mineral)};
 const dm=x=>x.shoot+x.root+x.seed+x.litter;
 return {state,production,removed,sprout,mobilized,decomposed,nResidual:q*dm(s)+s.mineral-q*removed-q*dm(state)-state.mineral,dmResidual:dm(s)+production-removed-decomposed-dm(state)};
}
