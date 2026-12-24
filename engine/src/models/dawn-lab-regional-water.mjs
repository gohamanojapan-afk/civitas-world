// Water-only transport. runoff is cumulative exported water; route only newly produced runoff.
export function regionalWaterStep(tiles,edges,{dt,newRunoff={}}){
 if(!Number.isFinite(dt)||dt<0)throw RangeError('dt');
 const next=Object.fromEntries(Object.entries(tiles).map(([id,s])=>[id,{...s,water:{...s.water}}]));
 const incoming=Object.fromEntries(Object.keys(tiles).map(id=>[id,0])),river={},ground={},groups=new Map(),seen=new Set();
 for(const e of edges){const {from,to,riverFraction=0,conductance=0}=e;if(!Object.hasOwn(tiles,from)||!Object.hasOwn(tiles,to)||from===to||![riverFraction,conductance].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('edge');const key=JSON.stringify([from,to]);if(seen.has(key))throw RangeError('duplicate');seen.add(key);if(!groups.has(from))groups.set(from,[]);groups.get(from).push({to,riverFraction,conductance});}
 for(const from of [...groups.keys()].sort()){const links=groups.get(from).sort((a,b)=>a.to.localeCompare(b.to)),w=tiles[from].water,f=links.reduce((v,e)=>v+e.riverFraction,0),fresh=newRunoff[from]??0;if(f>1+1e-12||!Number.isFinite(fresh)||fresh<0||fresh>w.runoff+1e-12)throw RangeError('runoff allocation');
 const demands=links.map(e=>e.conductance*Math.max(0,w.deep-tiles[e.to].water.deep)*dt),sum=demands.reduce((a,b)=>a+b,0),scale=sum?Math.min(1,w.deep/sum):0;
 for(let i=0;i<links.length;i++){const e=links[i],a=fresh*e.riverFraction,b=demands[i]*scale;next[from].water.runoff-=a;next[from].water.deep-=b;incoming[e.to]+=a;next[e.to].water.deep+=b;river[from+'>'+e.to]=a;ground[from+'>'+e.to]=b;}
 }
 return {tiles:next,incoming,river,ground};
}
