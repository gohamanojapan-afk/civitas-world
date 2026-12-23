// Compare consecutive multi-year windows, at the same annual seasonal phase.
// Spatial absolute differences prevent cancellation between tiles.
export function equilibriumDiagnostics(annual,{window=10,tolerance=.01,floor=1e-9}={}){
 if(!Number.isInteger(window)||window<1||!Number.isFinite(tolerance)||tolerance<0||!Number.isFinite(floor)||floor<=0)throw RangeError('diagnostic settings');
 if(annual.length<2*window)return {ready:false};
 const recent=annual.slice(-2*window);
 const ids=recent[0].tiles.map(t=>t.id);
 if(!ids.length||new Set(ids).size!==ids.length)throw Error('tile IDs');
 const metrics={ground:t=>t.ground,soil:t=>t.soil,live:t=>t.organic.live,detritus:t=>t.organic.detritus,humus:t=>t.organic.humus,microbes:t=>t.organic.microbes,N:t=>t.coupledNutrients.mineral.N,P:t=>t.coupledNutrients.mineral.P};
 for(let i=0;i<recent[0].tiles[0].cover.length;i++)metrics['cover'+i]=t=>t.cover[i];
 const maps=recent.map((y,i)=>{if(i&&y.year!==recent[i-1].year+1)throw Error('annual gap');const m=new Map(y.tiles.map(t=>[t.id,t]));if(m.size!==ids.length||y.tiles.length!==ids.length||ids.some(id=>!m.has(id)))throw Error('tile mismatch');return m;});
 const result={};
 for(const [key,get] of Object.entries(metrics)){
  let difference=0,scale=0,maximum=0,changing=0;
  for(const id of ids){
   const v=maps.map(m=>get(m.get(id)));if(!v.every(x=>Number.isFinite(x)&&x>=0))throw Error('invalid '+key);
   const a=v.slice(0,window).reduce((s,x)=>s+x,0)/window,b=v.slice(window).reduce((s,x)=>s+x,0)/window;
   const d=Math.abs(b-a),r=d/Math.max(a,b,floor);difference+=d;scale+=Math.max(a,b,floor);maximum=Math.max(maximum,r);if(r>tolerance)changing++;
  }
  result[key]={relativeSpatialChange:difference/scale,maximumTileChange:maximum,changingTileFraction:changing/ids.length};
 }
 return {ready:true,window,tolerance,stable:Object.values(result).every(x=>x.relativeSpatialChange<=tolerance&&x.changingTileFraction<=.05),metrics:result};
}
