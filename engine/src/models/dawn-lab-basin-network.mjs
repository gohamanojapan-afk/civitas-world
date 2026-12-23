import {partitionedBasinStep} from './dawn-lab-partitioned-basin.mjs';
// Synchronous routing: outlet water held in receiver inbox until next step.
export function basinNetworkStep(tiles,forcing,dt){
 const ids=new Map(tiles.map((t,i)=>[t.id,i]));
 if(ids.size!==tiles.length||forcing.length!==tiles.length)throw RangeError('network');
 const next=tiles.map(t=>({...t,inbox:0}));let input=0,evaporation=0,outlet=0,residual=0;
 for(let i=0;i<tiles.length;i++){
  const t=tiles[i],j=t.downstream===null?-1:ids.get(t.downstream);
  if(j===undefined||j===i||(j>=0&&tiles[j].elevation>=t.elevation)||!Number.isFinite(t.inbox)||t.inbox<0)throw RangeError('routing');
  const f=forcing[i],external=f.upstream??0;
  const z=partitionedBasinStep(t.state,{...t.params,...f,upstream:external+t.inbox},dt);
  next[i].state=z.state;input+=z.input-t.inbox;evaporation+=z.evaporation;residual+=z.residual;
  if(j<0)outlet+=z.outlet;else next[j].inbox+=z.outlet;
 }
 return {tiles:next,input,evaporation,outlet,residual};
}
