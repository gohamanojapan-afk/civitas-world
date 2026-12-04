// Read-only geography + locally provided basin reference; no implicit basin download.
import {createGeographyReference,loadGeographyReference} from "./geography-reference.mjs";
import {createBasinReference} from "./basin-reference.mjs";

function combine(geography,basins){
  return Object.freeze({
    hasTile:id=>geography.hasTile(id),
    scalar:(id,name,field)=>geography.scalar(id,name,field),
    get:(id,name)=>geography.get(id,name),
    basinTile(id){return basins?basins.tile(id):null;},
    basin(id){return basins?basins.basin(id):null;},
    basinTerminal(id){return basins?basins.terminal(id):null;}
  });
}

// Basin provenance and redistribution restrictions remain with the caller.
// Null explicitly means that the Level 6 dataset was not supplied.
export function createIntegratedGeographyReference(earth,datasets,basinData=null){
  const geography=createGeographyReference(earth,datasets);
  return combine(geography,basinData===null?null:createBasinReference(earth,basinData));
}
export async function loadIntegratedGeographyReference(earth,names,loadDataset,loadBasins=null){
  const geography=await loadGeographyReference(earth,names,loadDataset);
  const basinData=loadBasins===null?null:await loadBasins();
  return combine(geography,basinData===null?null:createBasinReference(earth,basinData));
}
