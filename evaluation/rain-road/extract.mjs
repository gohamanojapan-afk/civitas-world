// RAIN-ROAD stage 01: reuse previously archived W3 derived geography.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const read = async p => JSON.parse(await readFile(new URL(p, import.meta.url), 'utf8'));
export async function extractRainRoad() {
  const map = await read('../dawn-parameter-lab-v1/real-lateral-map.json');
  const edges = await read('../dawn-parameter-lab-v1/real-lateral-links.json');
  const scope = await read('../../world/scenarios/nile-sahara-scope-v2.json');
  const ids = scope.areaCandidate.tileIds;
  const rows = map.arms[0].tiles;
  const nodes = map.geometry.map((g,i) => {
    const t = rows[i];
    assert.equal(g.id,t.id);
    assert(map.arms.every(a=>a.tiles[i].id===g.id&&a.tiles[i].rain===t.rain));
    assert([g.lat,g.lon,t.rain,t.area].every(Number.isFinite)&&t.rain>=0&&t.area>0);
    return {id:g.id,lat:g.lat,lon:g.lon,rain:t.rain,area:t.area};
  });
  assert.equal(nodes.length,457);
  const nodeIds = new Set(nodes.map(n=>n.id));
  assert.equal(nodeIds.size,457);
  assert.equal(ids.length,457);
  assert.equal(new Set(ids).size,457);
  assert(ids.every(id=>nodeIds.has(id)));
  assert.equal(edges.length,1255);
  const keys=new Set(), adj=nodes.map(()=>[]);
  for(const {i,j,distanceKm} of edges){
    assert(Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&j<nodes.length&&i<j&&Number.isFinite(distanceKm)&&distanceKm>0);
    const key=i+'/'+j;assert(!keys.has(key));keys.add(key);
    adj[i].push(j);adj[j].push(i);
  }
  const seen=new Set([0]), queue=[0];
  for(let k=0;k<queue.length;k++) for(const j of adj[queue[k]]) if(!seen.has(j)){seen.add(j);queue.push(j);}
  assert.equal(seen.size,nodes.length);
  const rain=nodes.map(n=>n.rain), mean=rain.reduce((s,x)=>s+x,0)/nodes.length;
  const weighted=nodes.reduce((s,n)=>s+n.rain*n.area,0)/nodes.reduce((s,n)=>s+n.area,0);
  const b=rain.map(x=>(mean-x)/mean);
  assert(Math.abs(b.reduce((s,x)=>s+x,0))<1e-9);
  return {nodes,edges,b,audit:{nodes:nodes.length,edges:edges.length,connected:seen.size,min:Math.min(...rain),max:Math.max(...rain),mean,weighted,zero:rain.filter(x=>x===0).length}};
}
if(process.argv[1] && new URL('file:'+process.argv[1]).href===import.meta.url) console.log(JSON.stringify((await extractRainRoad()).audit,null,2));
