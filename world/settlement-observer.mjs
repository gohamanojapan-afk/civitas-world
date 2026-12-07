// Reuse the seven approved R02G miniature sprites. No inferred urban growth.
export const settlementStages=Object.freeze(["集落","村","町","街","小都市","中都市","大都市"]);
export function createSettlementSprites(){
return Array.from({length:7},(_,stage)=>{let c=document.createElement("canvas");c.width=c.height=48;let g=c.getContext("2d");function P(points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}function R(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
if(stage===0){P([[10,37],[23,12],[36,37]],"#e1c18b");P([[23,12],[31,7],[44,32],[36,37]],"#a98a58")}
else if(stage<=3){let n=stage,w=n===3?10:14;for(let i=0;i<n;i++){let x=Math.round(24-(n*w+(n-1)*2+5)/2+i*(w+2)),y=37;R(x,y-13,w,13,"#d6b17d");P([[x+w,y-13],[x+w+5,y-17],[x+w+5,y-4],[x+w,y]],"#96734d");P([[x-1,y-13],[x+w/2,y-23],[x+w+1,y-13]],"#b16b45");P([[x+w/2,y-23],[x+w/2+5,y-27],[x+w+6,y-17],[x+w+1,y-13]],"#81482f")}}
else{let n=stage-3,w=8,H=17+(n-1)*5;for(let i=0;i<n;i++){let x=Math.round(24-(n*11+3)/2+i*11),y=34;R(x,y-H,w,H,"#d3d1c5");P([[x+w,y-H],[x+w+4,y-H-3],[x+w+4,y-3],[x+w,y]],"#92958e");R(x-1,y-H-2,w+2,3,"#e6e4d8");R(x-1,y-H-5,3,3,"#e6e4d8");R(x+5,y-H-5,3,3,"#e6e4d8")}P([[4,29],[24,37],[44,29],[44,38],[24,46],[4,38]],"#b6b9b0");P([[24,37],[44,29],[44,38],[24,46]],"#92958e");P([[4,29],[24,37],[44,29],[44,26],[24,34],[4,26]],"#e5e3d7")}
return c});
}
const levels=["settlement","village","town","small-town","small-city","medium-city","large-city"];
// Observer only: resolve committed settlement entities to their permanent tile,
// never infer a settlement from total tile population or modern reference cities.
export function settlementMarkers(world){
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),out=[],seen=new Set();
 for(const row of world.entities?.settlements??[]){
   if(typeof row.id!=="string"||!row.id||seen.has(row.id))throw Error("Invalid settlement identity");
   seen.add(row.id);
   if(row.status==="ended"||row.status==="abandoned"||row.status==="destroyed")continue;
   const t=tiles.get(row.tileId);
   if(!t)continue;
   const candidate=Number.isInteger(row.stage)?row.stage:levels.indexOf(row.level);
   const stage=candidate>=0&&candidate<=6?candidate:null;
   out.push({id:row.id,tileId:t.id,lon:t.lon,lat:t.lat,regionId:t.regionId??null,stage,stageLabel:stage===null?(row.permanentOrigin?"原初都市・規模未分類":"規模未分類"):settlementStages[stage],label:typeof row.name==="string"&&row.name?row.name:row.id});
 }
 return out;
}
