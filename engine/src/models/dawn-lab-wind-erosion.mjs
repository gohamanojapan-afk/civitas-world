// Equal-area tiles; directed wind edges, null destination means exported dust.
export function windErosionStep(tiles,soil,exported,edges,{dt,rate=.3,wind=1,enabled=true,protect=true}){
 if(![dt,rate,wind].every(v=>Number.isFinite(v)&&v>=0))throw RangeError('wind inputs');
 const keys=['mass','C','N','P'],zero=()=>({mass:0,C:0,N:0,P:0}),eroded=zero(),deposited=zero(),out={...exported},next=Object.fromEntries(Object.entries(tiles).map(([id,s])=>[id,{...s}])),mass={...soil},groups={};
 for(const {from,to,weight=1} of edges){if(!Object.hasOwn(tiles,from)||(to!==null&&!Object.hasOwn(tiles,to))||!Number.isFinite(weight)||weight<0)throw RangeError('wind edge');(groups[from]??=[]).push({to,weight});}
 const transfers=[];
 for(const id of Object.keys(groups).sort()){
 const s=tiles[id],b=Object.values(s.plants).reduce((a,p)=>a+p.carbon,0),wet=Math.max(0,s.water.surface)/.05,weights=groups[id].reduce((a,e)=>a+e.weight,0);
 if(!enabled||!weights)continue;
 const f=-Math.expm1(-rate*Math.max(0,wind-0.2)*dt*(protect?Math.exp(-10*b-3*wet):1));
 const x={mass:soil[id]*f,C:s.deadC*f,N:s.deadN*f,P:s.deadP*f};
 mass[id]-=x.mass;next[id].deadC-=x.C;next[id].deadN-=x.N;next[id].deadP-=x.P;
 for(const k of keys)eroded[k]+=x[k];
 for(const e of groups[id])transfers.push({to:e.to,x:Object.fromEntries(keys.map(k=>[k,x[k]*e.weight/weights]))});
 }
 for(const {to,x} of transfers){if(to===null){for(const k of keys)out[k]+=x[k];}else{mass[to]+=x.mass;next[to].deadC+=x.C;next[to].deadN+=x.N;next[to].deadP+=x.P;for(const k of keys)deposited[k]+=x[k];}}
 return {tiles:next,soil:mass,exported:out,eroded,deposited};
}
