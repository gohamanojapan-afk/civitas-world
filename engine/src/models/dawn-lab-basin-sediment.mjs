// Conceptual equal-area basin. Sediment mass is a mineral tracer; CNP are separate stocks.
export function basinSedimentStep(tiles,stock,geometry,{dt,runoff={},runoffRoutes=null,flows={},spills={},enabled=true,protect=true,erosionRate=.2,settlingRate=4,particleP}){
 if(![dt,erosionRate,settlingRate].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('sediment inputs');
 const pk=['mineral','sorbed'],keys=['mass','C','N','P',...(particleP?pk:[])];
 const zero=()=>Object.fromEntries(keys.map(k=>[k,0]));
 const add=(a,b,f=1)=>{for(const k of keys)a[k]+=b[k]*f;};
 const next=Object.fromEntries(Object.entries(tiles).map(([id,s])=>[id,{...s}])),soil=structuredClone(stock.soil),river=structuredClone(stock.river),exported={...stock.exported},eroded=zero(),deposited=zero();
 let particles;
 if(particleP!==undefined){
  const valid=(v,m)=>v&&pk.every(k=>Number.isFinite(v[k])&&v[k]>=0&&(m>0||v[k]===0));
  if(!particleP||!valid(particleP.exported,exported.mass))throw RangeError('sediment particle P export');
  particles=structuredClone(particleP);
  for(const id of Object.keys(next))if(!valid(particles.soil?.[id],soil[id]))throw RangeError('sediment particle P soil');
  for(const id of Object.keys(river)){if(!valid(particles.river?.[id],river[id].mass))throw RangeError('sediment particle P river');for(const k of pk)river[id][k]=particles.river[id][k];}
  for(const k of pk)exported[k]=particles.exported[k];
 }
 for(const id of Object.keys(next).sort()){
 const s=next[id],g=geometry[id],to=runoffRoutes?runoffRoutes[id]?.to:g.sedimentOutlet;
 if(!enabled||!to)continue;
 const cover=Object.values(s.plants).reduce((v,p)=>v+p.carbon,0);
 const q=runoffRoutes?(runoffRoutes[id]?.water??0):(runoff[id]??0);if(!Number.isFinite(q)||q< -1e-12)throw RangeError('runoff');
 const f=-Math.expm1(-erosionRate*Math.max(0,q)*(protect?Math.exp(-10*cover):1));
 const x={mass:soil[id]*f,C:s.deadC*f,N:s.deadN*f,P:s.deadP*f};
 if(particles)for(const k of pk){x[k]=particles.soil[id][k]*f;particles.soil[id][k]-=x[k];}
 soil[id]-=x.mass;s.deadC-=x.C;s.deadN-=x.N;s.deadP-=x.P;add(river[to],x);add(eroded,x);
 }
 const old=structuredClone(river);
 for(const id of Object.keys(old).sort()){
 const g=geometry[id],v=old[id],a=flows[id],fraction=a?.water>0?Math.min(1,a.flow/a.water):0;
 add(river[id],v,-fraction);if(g.downstream!=null)add(river[g.downstream],v,fraction);else add(exported,v,fraction);
 }
 const after=structuredClone(river);
 for(const id of Object.keys(after).sort()){
 const g=geometry[id],v=after[id],flood=spills[id],targets=g.floodTargets??[];
 const ff=targets.length&&flood?.water>0?Math.min(1,flood.flow/flood.water):0;
 const deposit=(to,f)=>{const x=zero();add(x,v,f);soil[to]+=x.mass;if(particles)for(const k of pk)particles.soil[to][k]+=x[k];next[to].deadC+=x.C;next[to].deadN+=x.N;next[to].deadP+=x.P;add(deposited,x);add(river[id],x,-1);};
 for(const to of targets)deposit(to,ff/targets.length);
 deposit(id,(1-ff)*-Math.expm1(-settlingRate*dt));
 }
 if(particles){for(const id of Object.keys(river))for(const k of pk){particles.river[id][k]=river[id][k];delete river[id][k];}for(const k of pk){particles.exported[k]=exported[k];delete exported[k];delete eroded[k];delete deposited[k];}}
 return {tiles:next,stock:{soil,river,exported},eroded,deposited,...(particles?{particleP:particles}:{})};
}
