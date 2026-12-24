// Directed seed transport, simultaneous donor-limited export, no external creation.
export function seedDispersalStep(tiles,edges,{dt}){
 if(!Number.isFinite(dt)||dt<0)throw RangeError('dt');
 const next=structuredClone(tiles),out=new Map(),seen=new Set();
 for(const {from,to,rate} of edges){if(!Object.hasOwn(tiles,from)||!Object.hasOwn(tiles,to)||from===to||!Number.isFinite(rate)||rate<0)throw RangeError('edge');const k=JSON.stringify([from,to]);if(seen.has(k))throw RangeError('duplicate edge');seen.add(k);if(!out.has(from))out.set(from,[]);out.get(from).push({to,rate});}
 let moved=0;
 for(const from of [...out.keys()].sort()){const links=out.get(from).sort((a,b)=>a.to.localeCompare(b.to)),sum=links.reduce((v,e)=>v+e.rate,0);if(!sum)continue;if(!Number.isFinite(sum))throw RangeError('rate sum');const fraction=-Math.expm1(-sum*dt);
 for(const [id,p] of Object.entries(tiles[from].seeds??{})){for(const [k,v] of Object.entries(p)){if(!Number.isFinite(v)||v<0)throw RangeError('seed stock');const x=v*fraction;next[from].seeds[id][k]-=x;for(const {to,rate} of links){const bank=next[to].seeds??={};const q=bank[id]??={};q[k]=(q[k]??0)+x*rate/sum;}if(k==='carbon')moved+=x;}}}
 return {tiles:next,moved};
}
