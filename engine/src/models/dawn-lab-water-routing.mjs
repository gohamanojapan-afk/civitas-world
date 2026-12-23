// Detached directed drainage graph. Depth mm, area km2, volume m3.
// Runoff travels through a finite residence-time channel; outlet is explicit.
export function routeWaterStep(tiles,runoff,dt){
 if(!Number.isFinite(dt)||dt<=0||tiles.length!==runoff.length)throw RangeError('routing inputs');
 const ids=new Map(tiles.map((t,i)=>[t.id,i]));
 if(ids.size!==tiles.length)throw RangeError('duplicate tile');
 const next=tiles.map(t=>({...t})),incoming=tiles.map(()=>0);let outlet=0,input=0;
 for(let i=0;i<tiles.length;i++){
  const t=tiles[i],j=t.downstream===null?-1:ids.get(t.downstream);
  if(![t.area,t.channel,t.rate,runoff[i]].every(v=>Number.isFinite(v)&&v>=0)||!t.area||!Number.isFinite(t.elevation)||j===undefined||(j>=0&&!(tiles[j].elevation<t.elevation)))throw RangeError('invalid drainage');
  const v=runoff[i]*t.area*1000;input+=v;
  const stock=t.channel+v,q=stock*(-Math.expm1(-t.rate*dt));
  next[i].channel=stock-q;
  if(j<0)outlet+=q;else incoming[j]+=q;
 }
 for(let i=0;i<tiles.length;i++)next[i].channel+=incoming[i];
 const sum=x=>x.reduce((a,t)=>a+t.channel,0);
 return {tiles:next,outlet,input,incomingDepth:incoming.map((v,i)=>v/(tiles[i].area*1000)),residual:sum(tiles)+input-sum(next)-outlet};
}
