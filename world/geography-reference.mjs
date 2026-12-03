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
    // Scalar-only fast path avoids cloning a full row for numerical consumers.
    scalar(id,name,field){
      if(!ids.has(id)) throw Error("Unknown permanent tile");
      if(!indexes.has(name)) return null;
      const row=indexes.get(name).get(id);
      if(!Object.hasOwn(row,field)) return null;
      const value=row[field];
      if(value===null||["number","string","boolean"].includes(typeof value)) return value;
      throw Error("Non-scalar reference field");
    },
    get(id,name){
      if(!ids.has(id)) throw Error("Unknown permanent tile");
      if(!indexes.has(name)) return null;
      return structuredClone(indexes.get(name).get(id));
    }
  });
}

// Load datasets sequentially, retaining only isolated rows and permanent IDs.
export async function loadGeographyReference(earth, names, loadDataset) {
  const ids=new Set(earth.tiles.map(t=>t.id));
  if(ids.size!==earth.tiles.length) throw Error("Duplicate permanent tile");
  if(new Set(names).size!==names.length) throw Error("Duplicate dataset name");
  const refs=new Map();
  const identity={tiles:[...ids].map(id=>({id}))};
  for(const name of names){
    const doc=await loadDataset(name);
    refs.set(name,createGeographyReference(identity,{[name]:doc}));
  }
  return Object.freeze({
    hasTile:id=>ids.has(id),
    get(id,name){if(!ids.has(id))throw Error("Unknown permanent tile");return refs.has(name)?refs.get(name).get(id,name):null;},
    scalar(id,name,field){if(!ids.has(id))throw Error("Unknown permanent tile");return refs.has(name)?refs.get(name).scalar(id,name,field):null;}
  });
}
