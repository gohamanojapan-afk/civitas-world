// Read-only local HydroBASINS Level 6 reference; no redistribution or simulation state.
export function createBasinReference(earth,data){
 const ids=new Set(earth.tiles.map(t=>t.id)), basins=new Map(), links=new Map();
 if(ids.size!==earth.tiles.length||data.source!=="HydroBASINS v1c standard level 6")throw Error("Invalid basin reference");
 for(const b of data.basins){
  if(!Number.isSafeInteger(b.id)||b.id<=0||basins.has(b.id)||!Number.isSafeInteger(b.nextDown)||b.nextDown<0||![b.areaKm2,b.upstreamAreaKm2].every(x=>Number.isFinite(x)&&x>=0))throw Error("Invalid basin");
  basins.set(b.id,Object.freeze({...b}));
 }
 const terminal=new Map(),upstream=new Map([...basins.keys()].map(k=>[k,[]])),tileMembers=new Map([...basins.keys()].map(k=>[k,[]]));
 for(const id of basins.keys()){
  const path=[],seen=new Set();let k=id;
  while(k&&!terminal.has(k)){
   if(seen.has(k)||!basins.has(k))throw Error("Invalid downstream topology");
   seen.add(k);path.push(k);k=basins.get(k).nextDown;
  }
  const end=k?terminal.get(k):path.at(-1);
  for(const x of path)terminal.set(x,end);
 }
 for(const b of basins.values())if(b.nextDown)upstream.get(b.nextDown).push(b.id);
 for(const t of data.tiles){
  if(!ids.has(t.id)||links.has(t.id)||!Array.isArray(t.basinIds)||new Set(t.basinIds).size!==t.basinIds.length||t.basinIds.some(x=>!basins.has(x)))throw Error("Invalid tile basin link");
  links.set(t.id,Object.freeze([...t.basinIds]));
  for(const k of t.basinIds)tileMembers.get(k).push(t.id);
 }
 if(links.size!==ids.size)throw Error("Incomplete tile identity coverage");
 const degree=new Map([...upstream].map(([k,v])=>[k,v.length])),order=[...degree.keys()].filter(k=>degree.get(k)===0).sort((a,b)=>a-b);
 for(let i=0;i<order.length;i++){
   const n=basins.get(order[i]).nextDown;
   if(n){degree.set(n,degree.get(n)-1);if(degree.get(n)===0)order.push(n);}
 }
 if(order.length!==basins.size)throw Error("Invalid basin order");
 return Object.freeze({
  order:()=>[...order],
  tile(id){if(!links.has(id))throw Error("Unknown tile");const a=links.get(id);return {status:a.length===0?"unmatched":a.length===1?"matched":"ambiguous",basinIds:[...a]};},
  basin(id){return basins.has(id)?{...basins.get(id)}:null;},
  terminal(id){return terminal.get(id)??null;},
  downstreamPath(id){if(!basins.has(id))return null;const path=[];for(let k=id;k;k=basins.get(k).nextDown)path.push(k);return path;},
  upstream(id){return upstream.has(id)?[...upstream.get(id)]:null;},
  memberTiles(id){return tileMembers.has(id)?[...tileMembers.get(id)]:null;}
 });
}
