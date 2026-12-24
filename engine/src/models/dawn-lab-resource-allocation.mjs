// Each request is a coupled reaction bundle: all inputs scale by the same fraction.
// Progressive filling of fractional demand, optionally weighted by positive priority.
// No products are reused within this allocation stage.
export function allocateResources(stock,requests){
 const keys=Object.keys(stock).sort(),valid=x=>Number.isFinite(x)&&x>=0;
 if(!keys.every(k=>valid(stock[k])))throw RangeError('stock');
 const rows=requests.map(r=>({id:r.id,weight:r.weight??1,demand:r.demand})).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 if(rows.some(r=>typeof r.id!=='string'||!r.id||!Number.isFinite(r.weight)||r.weight<=0||Object.keys(r.demand).some(k=>!Object.hasOwn(stock,k)||!valid(r.demand[k])))||new Set(rows.map(r=>r.id)).size!==rows.length)throw RangeError('requests');
 const remaining={...stock},f=rows.map(()=>0);
 let active=rows.map((_,i)=>i);
 while(active.length){
  const rates=Object.fromEntries(keys.map(k=>[k,active.reduce((a,i)=>a+(rows[i].demand[k]??0)*rows[i].weight,0)]));
  let t=Math.min(...active.map(i=>(1-f[i])/rows[i].weight),...keys.filter(k=>rates[k]>0).map(k=>remaining[k]/rates[k]));
  if(!Number.isFinite(t)||t<0)throw RangeError('allocation scale');
  const blocked=new Set(keys.filter(k=>rates[k]>0&&remaining[k]/rates[k]<=t));
  const done=new Set(active.filter(i=>(1-f[i])/rows[i].weight<=t||keys.some(k=>blocked.has(k)&&(rows[i].demand[k]??0)>0)));
  if(!done.size)throw Error('allocation stalled');
  for(const i of active)f[i]=Math.min(1,f[i]+t*rows[i].weight);
  for(const k of keys)remaining[k]=Math.max(0,remaining[k]-t*rates[k]);
  active=active.filter(i=>!done.has(i));
 }
 const allocations=rows.map((r,i)=>({id:r.id,fraction:f[i],used:Object.fromEntries(keys.map(k=>[k,(r.demand[k]??0)*f[i]]))}));
 const residual=Object.fromEntries(keys.map(k=>[k,stock[k]-remaining[k]-allocations.reduce((a,r)=>a+r.used[k],0)]));
 return {allocations,remaining,residual};
}
