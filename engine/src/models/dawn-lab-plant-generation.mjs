// Continuous cohorts; all transfers carry C,N,P. No external recruitment.
const keys=['carbon','reserveC','supportC','rootC','nitrogen','phosphorus'];
const empty=()=>Object.fromEntries(keys.map(k=>[k,0]));
export function generationStep(s,{dt,traits={},light={},moisture={},seedRate=.1,seedDecay=.05,germRate=2,matureRate=.5,senescence=.04,oldRate=.2}){
 if(![dt,seedRate,seedDecay,germRate,matureRate,senescence,oldRate].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('generation inputs');
 const plants=structuredClone(s.plants),seeds=structuredClone(s.seeds??{});let deadC=s.deadC,deadN=s.deadN,deadP=s.deadP;
 const frac=r=>-Math.expm1(-r*dt);
 const transfer=(a,b,f)=>{for(const k of keys){const x=(a[k]??0)*f;a[k]=(a[k]??0)-x;b[k]=(b[k]??0)+x;}};
 const litter=(p,f)=>{const d=empty();transfer(p,d,f);deadC+=d.carbon+d.reserveC+d.supportC+d.rootC;deadN+=d.nitrogen;deadP+=d.phosphorus;};
 const events={};
 for(const id of Object.keys(traits).sort()){
  const j=plants[id+':young']??=empty(),m=plants[id+':mature']??=empty(),o=plants[id+':old']??=empty(),b=seeds[id]??=empty();
  const l=light[id]??0,w=moisture[id]??0;if(![l,w].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw RangeError('germination conditions');
  const seedDeath=b.carbon*frac(seedDecay);litter(b,frac(seedDecay));const germ=b.carbon*frac(germRate*l*w);transfer(b,j,frac(germRate*l*w));
  const oldDeath=o.carbon*frac(oldRate);litter(o,frac(oldRate));const aging=m.carbon*frac(senescence);transfer(m,o,frac(senescence));const maturation=j.carbon*frac(matureRate);transfer(j,m,frac(matureRate));
  // Seed carbon comes from reserves, N/P from parental stocks; no structural tissue transfer.
  let produced=0;for(const p of [m,o]){const x=Math.min(p.reserveC*frac(seedRate),p.nitrogen*20,p.phosphorus*200);p.reserveC-=x;p.nitrogen-=x/20;p.phosphorus-=x/200;b.carbon+=x;b.nitrogen+=x/20;b.phosphorus+=x/200;produced+=x;}
  events[id]={germ,produced,seedDeath,oldDeath,aging,maturation};
 }
 return {state:{...s,plants,seeds,deadC,deadN,deadP},events};
}
