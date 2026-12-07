// GEO-08: explicit, immutable computational repartition.
// Tile-owned state and infrastructure are never rewritten. Region-owned stocks
// require an approved allocation rule before the caller can activate a change.
export function createRegionPartition(tiles,regions){
  const by=new Map(tiles.map(t=>[t.id,{id:t.id,neighbors:[...t.neighbors],legalOwnerId:t.legalOwnerId,effectiveControllerId:t.effectiveControllerId}]));
  if(by.size!==tiles.length)throw Error("Duplicate permanent tile");
  const owner=new Map(),groups=new Map();
  function valid(ids){
    if(!Array.isArray(ids)||ids.length<1||ids.length>12||new Set(ids).size!==ids.length||ids.some(k=>!by.has(k)))throw Error("Invalid region membership");
    const first=by.get(ids[0]);
    if(ids.some(k=>by.get(k).legalOwnerId!==first.legalOwnerId||by.get(k).effectiveControllerId!==first.effectiveControllerId))throw Error("Mixed sovereignty");
    const allowed=new Set(ids),seen=new Set([ids[0]]),q=[ids[0]];
    for(let i=0;i<q.length;i++)for(const n of by.get(q[i]).neighbors)if(allowed.has(n)&&!seen.has(n)&&by.get(n).neighbors.includes(q[i])){seen.add(n);q.push(n);}
    if(seen.size!==ids.length)throw Error("Disconnected region");
  }
  for(const r of regions){
    if(typeof r.id!=="string"||!r.id||groups.has(r.id))throw Error("Invalid region ID");
    valid(r.tileIds);
    groups.set(r.id,[...r.tileIds].sort());
    for(const k of r.tileIds){if(owner.has(k))throw Error("Overlapping regions");owner.set(k,r.id);}
  }
  if(owner.size!==by.size)throw Error("Missing permanent tile");
  function snapshot(){return [...groups].map(([id,tileIds])=>({id,tileIds:[...tileIds]}));}
  function replace(oldIds,replacements){
    if(!oldIds.length||new Set(oldIds).size!==oldIds.length||oldIds.some(id=>!groups.has(id)))throw Error("Unknown source region");
    const before=new Set(oldIds.flatMap(id=>groups.get(id)));
    const after=replacements.flatMap(r=>r.tileIds);
    if(after.length!==before.size||new Set(after).size!==before.size||after.some(k=>!before.has(k)))throw Error("Permanent membership changed");
    return createRegionPartition([...by.values()],[...snapshot().filter(r=>!oldIds.includes(r.id)),...replacements]);
  }
  function regionEdges(){
    const edges=new Map();
    for(const [a,t] of by)for(const b of t.neighbors){
      if(!by.has(b)||a>=b)continue;
      if(!by.get(b).neighbors.includes(a))throw Error("Asymmetric permanent adjacency");
      const ra=owner.get(a),rb=owner.get(b);
      if(ra===rb)continue;
      const pair=[ra,rb].sort(),key=JSON.stringify(pair);
      if(!edges.has(key))edges.set(key,{a:pair[0],b:pair[1],tileEdges:[]});
      edges.get(key).tileEdges.push({a,b});
    }
    return [...edges.values()].sort((a,b)=>a.a.localeCompare(b.a)||a.b.localeCompare(b.b));
  }
  function aggregateTileStocks(stocks,fields){
    if(new Set(fields).size!==fields.length)throw Error("Duplicate stock field");
    return snapshot().map(r=>({id:r.id,stocks:Object.fromEntries(fields.map(f=>{
      let sum=0;
      for(const k of r.tileIds){
        const v=stocks instanceof Map?stocks.get(k)?.[f]:stocks[k]?.[f];
        if(!Number.isSafeInteger(v)||!Number.isSafeInteger(sum+v))throw Error("Missing or non-exact integer stock "+f);
        sum+=v;
      }
      return [f,sum];
    }))}));
  }
  // Callers supply the physically appropriate weight for each intensive variable.
  // Missing observations retain explicit coverage and never count as zero values.
  function aggregateIntensive(read){
    if(typeof read!=="function")throw Error("Explicit value and weight policy required");
    return snapshot().map(r=>{
      let weighted=0,observedWeight=0,totalWeight=0,missingTiles=0,unknownWeightTiles=0;
      for(const id of r.tileIds){
        const {value,weight}=read(id);
        if(value!==null&&!Number.isFinite(value))throw Error("Invalid intensive value");
        if(weight===null){unknownWeightTiles++;if(value===null)missingTiles++;continue;}
        if(!Number.isFinite(weight)||weight<0)throw Error("Invalid intensive weight");
        totalWeight+=weight;
        if(value===null){missingTiles++;continue;}
        observedWeight+=weight;weighted+=value*weight;
      }
      if(![weighted,observedWeight,totalWeight].every(Number.isFinite))throw Error("Intensive aggregation overflow");
      return {id:r.id,value:observedWeight>0?weighted/observedWeight:null,observedWeight,totalWeight,coverage:unknownWeightTiles===0&&totalWeight>0?observedWeight/totalWeight:null,missingTiles,unknownWeightTiles};
    });
  }
  return Object.freeze({
    snapshot,regionEdges,aggregateTileStocks,aggregateIntensive,
    regionOf:id=>owner.get(id)??null,
    split(id,parts){if(parts.length<2)throw Error("Split requires multiple regions");return replace([id],parts);},
    merge(ids,newId){if(ids.length<2||ids.some(id=>!groups.has(id)))throw Error("Merge requires existing regions");return replace(ids,[{id:newId,tileIds:ids.flatMap(id=>groups.get(id))}]);},
    repartition:replace
  });
}

// Explicit application to a world with tile-owned state only. The caller must
// attest region-owned state is absent; this does not allocate regional stocks.
export function applyTileOwnedPartition(world,partition,{regionOwnedStateAbsent=false}={}){
 if(regionOwnedStateAbsent!==true)throw Error("Region-owned state must be reconciled before repartition");
 const regions=partition.snapshot();
 const checked=createRegionPartition(world.tiles,regions);
 const old=new Map(world.regions.map(r=>[r.id,r]));
 // Never silently discard unknown regional state or metadata.
 for(const r of old.values())if(Object.keys(r).some(k=>!["id","tileIds"].includes(k)))throw Error("Region metadata requires reconciliation");
 return {...world,regions:checked.snapshot(),tiles:world.tiles.map(t=>({...t,regionId:checked.regionOf(t.id)}))};
}

// Split only when current sovereignty or connectivity requires it. No political
// state is changed and no merge threshold is invented. Activation remains explicit.
export function reconcileRegionSovereignty(tiles,regions){
 const by=new Map(tiles.map(t=>[t.id,t])),seen=new Set(),reserved=new Set(regions.map(r=>r.id)),next=[];
 if(by.size!==tiles.length||reserved.size!==regions.length)throw Error("Duplicate identity");
 for(const r of regions){
   if(typeof r.id!=="string"||!r.id||!Array.isArray(r.tileIds)||r.tileIds.length<1||r.tileIds.length>12)throw Error("Invalid source region");
   const pending=new Set(r.tileIds);
   if(pending.size!==r.tileIds.length)throw Error("Duplicate region tile");
   for(const id of pending){if(!by.has(id)||seen.has(id))throw Error("Invalid source coverage");seen.add(id);}
   const groups=[];
   for(const start of [...pending].sort()){
     if(!pending.delete(start))continue;
     const first=by.get(start),q=[start];
     for(let i=0;i<q.length;i++)for(const id of [...by.get(q[i]).neighbors].sort()){
       if(!pending.has(id))continue;
       const t=by.get(id);
       if(t.legalOwnerId===first.legalOwnerId&&t.effectiveControllerId===first.effectiveControllerId&&t.neighbors.includes(q[i])){pending.delete(id);q.push(id);}
     }
     groups.push(q.sort());
   }
   for(let i=0;i<groups.length;i++){
     let id=r.id;
     if(i){id=r.id+":sovereignty:"+groups[i][0];while(reserved.has(id))id+=":";reserved.add(id);}
     next.push({id,tileIds:groups[i]});
   }
 }
 if(seen.size!==by.size)throw Error("Missing permanent tile");
 return createRegionPartition(tiles,next);
}

// Convert region-owned extensive stocks into new region totals only with
// caller-authorized exact tile allocations. Financial/large quantities use
// bigint; no rounding, area allocation, or entity/account reassignment.
export function proposeRegionStockMigration(before,after,regionalStocks,tileAllocations){
 if(!(regionalStocks instanceof Map)||!(tileAllocations instanceof Map))throw Error("Explicit region stocks and tile allocations required");
 const old=before.snapshot(),next=after.snapshot(),ids=new Set(old.flatMap(r=>r.tileIds));
 if(next.flatMap(r=>r.tileIds).length!==ids.size||next.some(r=>r.tileIds.some(id=>!ids.has(id)))||tileAllocations.size!==ids.size||regionalStocks.size!==old.length)throw Error("Stock migration identity mismatch");
 const fields=Object.keys(regionalStocks.get(old[0]?.id)??{}).sort();
 if(!fields.length)throw Error("No stock fields");
 const types=new Map(fields.map(k=>[k,typeof regionalStocks.get(old[0].id)[k]]));
 const zero=k=>types.get(k)==="bigint"?0n:0;
 function validate(row){
   if(!row||Object.keys(row).sort().join("\u0000")!==fields.join("\u0000"))throw Error("Stock field mismatch");
   for(const k of fields){
     const v=row[k];
     if(typeof v!==types.get(k)||!(typeof v==="bigint"?v>=0n:Number.isSafeInteger(v)&&v>=0))throw Error("Invalid exact stock "+k);
   }
 }
 function sum(tileIds){
   const out=Object.fromEntries(fields.map(k=>[k,zero(k)]));
   for(const id of tileIds){
     const row=tileAllocations.get(id);validate(row);
     for(const k of fields){
       const v=out[k]+row[k];
       if(typeof v==="number"&&!Number.isSafeInteger(v))throw Error("Stock overflow "+k);
       out[k]=v;
     }
   }
   return out;
 }
 for(const r of old){
   const row=regionalStocks.get(r.id);validate(row);
   const allocated=sum(r.tileIds);
   for(const k of fields)if(allocated[k]!==row[k])throw Error("Source stock not conserved: "+r.id+" "+k);
 }
 return new Map(next.map(r=>[r.id,sum(r.tileIds)]));
}

// Deterministic compact-region repair after sovereignty splits. The caller
// decides geographic/transport compatibility; only adjacent compatible
// groups whose combined size is at most the approved nominal nine can merge.
export function mergeCompatibleSmallRegions(tiles,partition,compatible){
 if(typeof compatible!=="function")throw Error("Explicit geographic compatibility required");
 const by=new Map(tiles.map(t=>[t.id,t]));
 let current=createRegionPartition(tiles,partition.snapshot());
 let merges=0;
 for(;;){
   const groups=new Map(current.snapshot().map(r=>[r.id,r])),candidates=[];
   for(const e of current.regionEdges()){
     const a=groups.get(e.a),b=groups.get(e.b),size=a.tileIds.length+b.tileIds.length;
     if(size>9)continue;
     const x=by.get(a.tileIds[0]),y=by.get(b.tileIds[0]);
     if(x.legalOwnerId!==y.legalOwnerId||x.effectiveControllerId!==y.effectiveControllerId)continue;
     if(compatible(structuredClone(a),structuredClone(b),structuredClone(e.tileEdges))!==true)continue;
     candidates.push({a,b,size,shared:e.tileEdges.length});
   }
   candidates.sort((x,y)=>y.shared-x.shared||y.size-x.size||x.a.id.localeCompare(y.a.id)||x.b.id.localeCompare(y.b.id));
   const used=new Set(),replacements=[];
   for(const {a,b} of candidates){
     if(used.has(a.id)||used.has(b.id))continue;
     used.add(a.id);used.add(b.id);replacements.push({id:a.id,tileIds:[...a.tileIds,...b.tileIds]});
   }
   if(!replacements.length)return {partition:current,merges};
   current=current.repartition([...used],replacements);
   merges+=replacements.length;
 }
}
