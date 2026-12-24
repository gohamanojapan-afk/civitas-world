// Equal-area conceptual basin. Water stocks in depth-equivalent units.
export function basinWaterStep(tiles,channel,geometry,edges,{dt,fresh={},river=true,ground=true,infiltration=true,catchment=false}){
 if(!Number.isFinite(dt)||dt<0)throw RangeError('dt');
 const next=Object.fromEntries(Object.entries(tiles).map(([id,s])=>[id,{...s,water:{...s.water}}])),ch={...channel},incoming=Object.fromEntries(Object.keys(tiles).map(id=>[id,0]));
 const head=id=>geometry[id].base+tiles[id].water.deep/geometry[id].yield;
 let routed=0,seeped=0,exchanged=0;const requests=[],runoffRoutes={};
 for(const id of Object.keys(tiles).sort()){const g=geometry[id],w=tiles[id].water;if(!Number.isFinite(g.base)||!(g.yield>0)||!Number.isFinite(g.yield))throw RangeError('geometry');
 const to=catchment?g.sedimentOutlet:id;if(river&&to!=null&&Object.hasOwn(ch,to)){const f=fresh[id]??0;if(!Number.isFinite(f)||f<0||f>w.runoff+1e-12)throw RangeError('fresh runoff');next[id].water.runoff-=f;ch[to]+=f;runoffRoutes[id]={to,water:f};}}
 const old={...ch},flows={};
 for(const id of Object.keys(old).sort()){const g=geometry[id],v=old[id];const leak=infiltration?Math.min(v*-Math.expm1(-2*(g.conductivity??1)*dt),Math.max(0,(g.deepCapacity??2)-next[id].water.deep)):0;ch[id]-=leak;next[id].water.deep+=leak;seeped+=leak;
 const available=v-leak,flow=river?available*-Math.expm1(-12*dt):0;flows[id]={water:v,flow};ch[id]-=flow;if(g.downstream!=null){ch[g.downstream]+=flow;routed+=flow;}else next[id].water.runoff+=flow;
 const bank=infiltration?Math.min(available-flow,available*-Math.expm1(-dt)):0;ch[id]-=bank;incoming[id]+=bank;seeped+=bank;}
 if(ground)for(const [a,b,k] of edges){const d=head(a)-head(b);if(d!==0)requests.push({from:d>0?a:b,to:d>0?b:a,q:Math.abs(d)*k*dt*Math.min(geometry[a].conductivity??1,geometry[b].conductivity??1)});}
 const out={},ins={};for(const e of requests){out[e.from]=(out[e.from]??0)+e.q;ins[e.to]=(ins[e.to]??0)+e.q;}
 for(const e of requests){const q=e.q*Math.min(1,next[e.from].water.deep/out[e.from],Math.max(0,(geometry[e.to].deepCapacity??2)-next[e.to].water.deep)/ins[e.to]);e.actual=q;}
 for(const e of requests){next[e.from].water.deep-=e.actual;next[e.to].water.deep+=e.actual;exchanged+=e.actual;}
 return {tiles:next,channel:ch,incoming,routed,seeped,exchanged,flows,runoffRoutes};
}
