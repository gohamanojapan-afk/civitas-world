// Read-only reference adapter; no simulation state mutation or implicit defaults.
function tileIds(earth){
 const ids=new Set(earth.tiles.map(t=>t.id));
 if(ids.size!==earth.tiles.length)throw Error("Duplicate permanent tile");
 return ids;
}
function indexDataset(ids,name,doc){
 const rows=Array.isArray(doc)?doc:doc.tiles;
 const index=new Map(rows.map(t=>[t.id,structuredClone(t)]));
 if(index.size!==ids.size||rows.length!==ids.size||[...index.keys()].some(id=>!ids.has(id)))throw Error("Reference identity mismatch: "+name);
 return index;
}
function adapter(ids,indexes){
 return Object.freeze({
  hasTile:id=>ids.has(id),
  scalar(id,name,field){
   if(!ids.has(id))throw Error("Unknown permanent tile");
   if(!indexes.has(name))return null;
   const row=indexes.get(name).get(id);
   if(!Object.hasOwn(row,field))return null;
   const value=row[field];
   if(value===null||["number","string","boolean"].includes(typeof value))return value;
   throw Error("Non-scalar reference field");
  },
  get(id,name){
   if(!ids.has(id))throw Error("Unknown permanent tile");
   if(!indexes.has(name))return null;
   return structuredClone(indexes.get(name).get(id));
  }
 });
}
export function createGeographyReference(earth,datasets){
 const ids=tileIds(earth),indexes=new Map();
 for(const [name,doc] of Object.entries(datasets))indexes.set(name,indexDataset(ids,name,doc));
 return adapter(ids,indexes);
}
export async function loadGeographyReference(earth,names,loadDataset){
 const ids=tileIds(earth),indexes=new Map();
 if(new Set(names).size!==names.length)throw Error("Duplicate dataset name");
 for(const name of names)indexes.set(name,indexDataset(ids,name,await loadDataset(name)));
 return adapter(ids,indexes);
}
