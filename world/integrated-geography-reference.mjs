// Read-only geography + locally provided basin reference; no implicit basin download.
import {createGeographyReference,loadGeographyReference} from "./geography-reference.mjs";
import {createBasinReference} from "./basin-reference.mjs";

function combine(geography,basins){
  function terrain(id){
    const row=geography.get(id,"terrain");
    if(!row || !Object.hasOwn(row,"landSampleCount"))return null;
    return Object.freeze({sampleCount:row.landSampleCount,elevationM:row.landElevationM,reliefM:row.landReliefM,terrainEstimate:row.landTerrainEstimate});
  }
  return Object.freeze({
    hasTile:id=>geography.hasTile(id),
    landTerrain:terrain,
    resourceEvidence(id){
      const row=geography.get(id,"resources");
      if(!row)return null;
      const fields=["mineralOccurrenceIds","coalMineIds","petroleumAssessmentProvinceIds"];
      if(row.coverage!=="unknown" || fields.some(k=>!Array.isArray(row[k]) || row[k].some(v=>typeof v!=="string") || new Set(row[k]).size!==row[k].length))throw Error("Invalid resource evidence");
      const mineralCommodityEvidence=row.mineralCommodityEvidence??null;
      if(mineralCommodityEvidence!==null){
        const ids=new Set(row.mineralOccurrenceIds),seen=new Set();
        if(!Array.isArray(mineralCommodityEvidence)||mineralCommodityEvidence.length!==ids.size)throw Error("Incomplete mineral commodity evidence");
        for(const rec of mineralCommodityEvidence){
          if(!ids.has(rec.id)||seen.has(rec.id)||!Array.isArray(rec.commodities)||!rec.commodities.length||new Set(rec.commodities).size!==rec.commodities.length||rec.commodities.some(k=>typeof k!=="string"||!k))throw Error("Invalid mineral commodity evidence");
          seen.add(rec.id);Object.freeze(rec.commodities);Object.freeze(rec);
        }
        Object.freeze(mineralCommodityEvidence);
      }
      return Object.freeze({coverage:row.coverage,...Object.fromEntries(fields.map(k=>[k,Object.freeze(row[k])])),mineralCommodityEvidence});
    },
    scalar:(id,name,field)=>geography.scalar(id,name,field),
    get:(id,name)=>geography.get(id,name),
    basinTile(id){if(!geography.hasTile(id))throw Error('Unknown permanent tile');return basins?basins.tile(id):null;},
    basin(id){return basins?basins.basin(id):null;},
    basinTerminal(id){return basins?basins.terminal(id):null;},
    basinOrder(){return basins?basins.order():null;},
    basinDownstreamPath(id){return basins?basins.downstreamPath(id):null;},
    basinUpstream(id){return basins?basins.upstream(id):null;},
    basinMemberTiles(id){return basins?basins.memberTiles(id):null;}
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
