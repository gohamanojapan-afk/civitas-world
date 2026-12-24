// Equal-area conceptual basin; ponding is a conservative independent stock.
export function basinFloodplainStep(tiles,channel,pond,geometry,{dt,enabled=true,stress=true}){
 if(!Number.isFinite(dt)||dt<0)throw RangeError('dt');
 const next=Object.fromEntries(Object.entries(tiles).map(([id,s])=>[id,{...s,water:{...s.water}}])),ch={...channel},p={...pond},incoming={},exposure={},spills={};let overflow=0,recharge=0,drain=0,lossC=0;
 for(const id of Object.keys(next).sort()){p[id]??=0;incoming[id]=0;exposure[id]=0;}
 for(const id of Object.keys(ch).sort()){
 const g=geometry[id],capacity=g.channelCapacity,area=g.channelArea;
 if(!(capacity>=0)||!(area>0)||!Number.isFinite(capacity)||!Number.isFinite(area))throw RangeError('channel geometry');
 const excess=enabled?Math.max(0,ch[id]-capacity):0,targets=g.floodTargets??[];
 if(targets.length){spills[id]={water:ch[id],flow:excess};ch[id]-=excess;overflow+=excess;for(const to of targets){if(!Object.hasOwn(p,to))throw RangeError('flood target');p[to]+=excess/targets.length;}}
 }
 for(const id of Object.keys(next).sort()){
 const s=next[id],v=p[id];if(!Number.isFinite(v)||v<0)throw RangeError('pond stock');
 exposure[id]=v/(v+.05);
 const q=Math.min(v*-Math.expm1(-3*(geometry[id].conductivity??1)*dt),Math.max(0,(geometry[id].deepCapacity??2)-s.water.deep));p[id]-=q;s.water.deep+=q;recharge+=q;
 const d=p[id]*-Math.expm1(-4*dt);p[id]-=d;incoming[id]=d;drain+=d;
 if(stress&&exposure[id]>0){s.plants=structuredClone(s.plants);const f=-Math.expm1(-.5*exposure[id]*dt);for(const a of Object.values(s.plants)){for(const k of ['carbon','reserveC','supportC','rootC','nitrogen','phosphorus']){const x=(a[k]??0)*f;a[k]=(a[k]??0)-x;const pool=k==='nitrogen'?'deadN':k==='phosphorus'?'deadP':'deadC';s[pool]+=x;if(pool==='deadC')lossC+=x;}}}
 }
 return {tiles:next,channel:ch,pond:p,incoming,exposure,overflow,recharge,drain,lossC,spills,stage:Object.fromEntries(Object.entries(ch).map(([id,v])=>[id,v/geometry[id].channelArea]))};
}
