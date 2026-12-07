export function createGeographyLabels(earth,doc){
 const ids=new Set(earth.tiles.map(t=>t.id)),by=new Map(doc.tiles.map(t=>[t.id,structuredClone(t)]));
 if(ids.size!==earth.tiles.length||by.size!==ids.size||doc.tiles.length!==ids.size||[...ids].some(id=>!by.has(id)))throw Error("Label identity mismatch");
 const norm=x=>String(x??"").normalize("NFKC").toLowerCase().trim();
 const rows=[...by.values()].map(t=>{
   const city=t.nearestReferenceCity;
   const labels=t.modernAdminCandidates.flatMap(r=>[r.name,r.nameJa,r.continent,r.region,r.sourceCode]);
   return {id:t.id,terms:[t.id,...labels,city?.name,city?.nameJa].map(norm).filter(Boolean),distance:city?.distanceKm??Infinity};
 });
 return Object.freeze({get:id=>by.has(id)?structuredClone(by.get(id)):null,search(query,limit=30){
   const q=norm(query);if(!q)return [];
   if(!Number.isSafeInteger(limit)||limit<1)throw Error("Invalid search limit");
   return rows.filter(r=>r.terms.some(s=>s.includes(q))).sort((a,b)=>Number(b.terms.includes(q))-Number(a.terms.includes(q))||a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,limit).map(r=>structuredClone(by.get(r.id)));
 }});
}
