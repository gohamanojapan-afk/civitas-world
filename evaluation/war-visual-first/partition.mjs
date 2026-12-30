// Independent visual experiment only; no production model changes.
const tiles=[];
for(let q=-5;q<=5;q++)for(let r=-5;r<=5;r++)if(Math.abs(q+r)<=5)tiles.push({q,r});
const neighbors=tiles.map(a=>tiles.map((b,i)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r))===1?i:-1).filter(i=>i>=0));
let s=1729;
const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
const free=new Set(tiles.map((_,i)=>i)),groups=[];
while(free.size){const a=[...free],i=a[Math.floor(rand()*a.length)],size=1+Math.floor(rand()*6),p=[i];free.delete(i);while(p.length<size){const b=[...new Set(p.flatMap(j=>neighbors[j]).filter(j=>free.has(j)))];if(!b.length)break;const j=b[Math.floor(rand()*b.length)];p.push(j);free.delete(j)}groups.push(p)}
const connected=groups.every(p=>{const v=new Set([p[0]]);for(const i of v)for(const j of neighbors[i])if(p.includes(j))v.add(j);return v.size===p.length});
if(tiles.length!==91||groups.flat().length!==91||new Set(groups.flat()).size!==91||!connected||groups.some(p=>p.length<1||p.length>6))throw Error("partition invariant");
console.log(JSON.stringify({seed:1729,tiles,groups,connected},null,2));
