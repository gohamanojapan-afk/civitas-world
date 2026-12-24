// Support carbon is a separate stock; height depends on support per living carbon.
export function layeredCanopyStep(s,{dt,incident=.8,extinction=1,efficiency=.1,moisture=1,traits={}}){
 if(![dt,incident,extinction,efficiency,moisture].every(v=>Number.isFinite(v)&&v>=0)||moisture>1)throw RangeError('canopy inputs');
 const ids=Object.keys(s.plants).sort(),plants={},layers=new Map();let invested=0;
 for(const id of ids){
  const p=s.plants[id],t=traits[id]??{},target=t.supportTarget??0,rate=t.investRate??.5,leaf=t.leafAreaPerC??10;
  if(![p.carbon,p.reserveC,p.supportC??0,target,rate,leaf].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('canopy trait');
  const support=p.supportC??0,investment=Math.min(Math.max(0,p.reserveC-.1*p.carbon*dt),Math.max(0,target*p.carbon-support),rate*p.carbon*dt);
  const q={...p,reserveC:p.reserveC-investment,supportC:support+investment};plants[id]=q;invested+=investment;
  const height=p.carbon?Math.floor(10*q.supportC/p.carbon+1e-12):0;
  const a=p.carbon*leaf; if(!layers.has(height))layers.set(height,[]);layers.get(height).push({id,a});
 }
 const incoming=incident*dt;let remaining=incoming,carbon=0;const absorbedBy={};
 for(const h of [...layers.keys()].sort((a,b)=>b-a)){
  const rows=layers.get(h),area=rows.reduce((v,x)=>v+x.a,0),abs=remaining*-Math.expm1(-extinction*area);remaining-=abs;
  for(const {id,a} of rows){const light=area?abs*a/area:0,c=light*efficiency*moisture;absorbedBy[id]=light;plants[id].reserveC+=c;carbon+=c;}
 }
 return {state:{...s,plants},incoming,absorbed:incoming-remaining,transmitted:remaining,carbon,invested,absorbedBy};
}
// Structural tissue follows the same fractional mortality as living tissue.
// Call after the existing survival step; transfer dead support to litter.
export function recycleSupport(before,after,dt){
 let deadC=after.deadC;const plants={...after.plants};
 for(const id of Object.keys(plants).sort()){
  const p=before.plants[id],q=plants[id],support=p.supportC??0;
  // Recover mortality fraction from total plant N after survival only if known;
  // instead use explicit survival fraction supplied by competition step.
  const f=after.plantMortality[id];const lost=support*f;deadC+=lost;plants[id]={...q,supportC:support-lost};
 }
 return {...after,plants,deadC};
}
