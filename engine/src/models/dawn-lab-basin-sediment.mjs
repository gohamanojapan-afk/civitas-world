// Conceptual equal-area basin. Sediment mass is a mineral tracer; CNP are separate stocks.
const keys=['mass','C','N','P'];
const zero=()=>({mass:0,C:0,N:0,P:0});
const add=(a,b,f=1)=>{for(const k of keys)a[k]+=b[k]*f;};
export function basinSedimentStep(tiles,stock,geometry,{dt,runoff={},runoffRoutes=null,flows={},spills={},enabled=true,protect=true,erosionRate=.2,settlingRate=4}){
 if(![dt,erosionRate,settlingRate].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('sediment inputs');
 const next=Object.fromEntries(Object.entries(tiles).map(([id,s])=>[id,{...s}])),soil=structuredClone(stock.soil),river=structuredClone(stock.river),exported={...stock.exported},eroded=zero(),deposited=zero();
 for(const id of Object.keys(next).sort()){
 const s=next[id],g=geometry[id],to=runoffRoutes?runoffRoutes[id]?.to:g.sedimentOutlet;
 if(!enabled||!to)continue;
 const cover=Object.values(s.plants).reduce((v,p)=>v+p.carbon,0);
 const q=runoffRoutes?(runoffRoutes[id]?.water??0):(runoff[id]??0);if(!Number.isFinite(q)||q< -1e-12)throw RangeError('runoff');
 const f=-Math.expm1(-erosionRate*Math.max(0,q)*(protect?Math.exp(-10*cover):1));
 const x={mass:soil[id]*f,C:s.deadC*f,N:s.deadN*f,P:s.deadP*f};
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
 const deposit=(to,f)=>{const x=zero();add(x,v,f);soil[to]+=x.mass;next[to].deadC+=x.C;next[to].deadN+=x.N;next[to].deadP+=x.P;add(deposited,x);add(river[id],x,-1);};
 for(const to of targets)deposit(to,ff/targets.length);
 deposit(id,(1-ff)*-Math.expm1(-settlingRate*dt));
 }
 return {tiles:next,stock:{soil,river,exported},eroded,deposited};
}
