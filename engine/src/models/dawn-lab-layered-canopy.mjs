// Support carbon is a separate stock; height depends on support per living carbon.
export function layeredCanopyStep(s,{dt,incident=.8,extinction=1,efficiency=.1,moisture=1,plantMoisture={},traits={},continuous=false,patchy=false,crownAreaPerC=3,investSupport=true}){
 if(![dt,incident,extinction,efficiency,moisture].every(v=>Number.isFinite(v)&&v>=0)||moisture>1)throw RangeError('canopy inputs');
 const ids=Object.keys(s.plants).sort(),plants={},layers=new Map();let invested=0;
 for(const id of ids){
  const p=s.plants[id],t=traits[id]??{},target=t.supportTarget??0,rate=t.investRate??.5,leaf=t.leafAreaPerC??10;
  if(![p.carbon,p.reserveC,p.supportC??0,target,rate,leaf].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('canopy trait');
  const support=p.supportC??0,investment=investSupport?Math.min(Math.max(0,p.reserveC-.1*(p.carbon+(p.supportC??0)+(p.rootC??0))*dt),Math.max(0,target*p.carbon-support),rate*p.carbon*dt):0;
  const q={...p,reserveC:p.reserveC-investment,supportC:support+investment};plants[id]=q;invested+=investment;
  const height=p.carbon?10*q.supportC/p.carbon:0;
  const a=p.carbon*leaf;
  const h=Math.floor(height+1e-12),fraction=continuous?Math.max(0,Math.min(1,height-h)):0;
  for(const [level,area] of [[h,a*(1-fraction)],[h+1,a*fraction]]){if(!area)continue;if(!layers.has(level))layers.set(level,[]);layers.get(level).push({id,a:area});}
 }
 const incoming=incident*dt;let remaining=incoming,carbon=0;const absorbedBy=Object.fromEntries(ids.map(id=>[id,0]));
 for(const h of [...layers.keys()].sort((a,b)=>b-a)){
  const rows=layers.get(h),area=rows.reduce((v,x)=>v+x.a,0),cover=patchy?-Math.expm1(-crownAreaPerC*area):1,abs=cover?remaining*cover*-Math.expm1(-extinction*area/cover):0;remaining-=abs;
  for(const {id,a} of rows){const light=area?abs*a/area:0,c=light*efficiency*moisture*(plantMoisture[id]??1);absorbedBy[id]+=light;plants[id].reserveC+=c;carbon+=c;}
 }
 return {state:{...s,plants},incoming,absorbed:incoming-remaining,transmitted:remaining,carbon,invested,absorbedBy,canopyCover:-Math.expm1(-crownAreaPerC*[...layers.values()].flat().reduce((v,x)=>v+x.a,0))};
}
