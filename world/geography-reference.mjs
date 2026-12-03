// Read-only reference adapter; no simulation state mutation or implicit defaults.
export function createGeographyReference(earth, datasets) {
  const ids=new Set(earth.tiles.map(t=>t.id));
  if(ids.size!==earth.tiles.length) throw Error("Duplicate permanent tile");
  const indexes=new Map();
  for(const [name,doc] of Object.entries(datasets)){
    const rows=Array.isArray(doc)?doc:doc.tiles;
    const index=new Map(rows.map(t=>[t.id,structuredClone(t)]));
    if(index.size!==ids.size||rows.length!==ids.size||[...index.keys()].some(id=>!ids.has(id))) throw Error("Reference identity mismatch: "+name);
    indexes.set(name,index);
  }
  return Object.freeze({
    hasTile:id=>ids.has(id),
    get(id,name){
      if(!ids.has(id)) throw Error("Unknown permanent tile");
      if(!indexes.has(name)) return null;
      return structuredClone(indexes.get(name).get(id));
    }
  });
}
