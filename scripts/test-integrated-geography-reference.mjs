import assert from "node:assert/strict";
import {createIntegratedGeographyReference,loadIntegratedGeographyReference} from "../world/integrated-geography-reference.mjs";

const earth={tiles:[{id:"a"},{id:"b"},{id:"c"}]};
const datasets={climate:{tiles:[{id:"a",temperature:12},{id:"b",temperature:null},{id:"c",temperature:3}]}};
const basins={source:"HydroBASINS v1c standard level 6",
  basins:[{id:1,nextDown:2,areaKm2:1,upstreamAreaKm2:2},{id:2,nextDown:0,areaKm2:3,upstreamAreaKm2:4}],
  tiles:[{id:"a",basinIds:[1]},{id:"b",basinIds:[]},{id:"c",basinIds:[1,2]}]};
const ref=createIntegratedGeographyReference(earth,datasets,basins);
assert.equal(ref.scalar("a","climate","temperature"),12);
assert.equal(ref.scalar("b","climate","temperature"),null);
assert.equal(ref.get("c","climate").id,"c");
assert.equal(ref.basinTile("a").status,"matched");
assert.equal(ref.basinTile("b").status,"unmatched");
assert.equal(ref.basinTile("c").status,"ambiguous");
assert.equal(ref.basinTerminal(1),2);
assert.equal(ref.basin(2).nextDown,0);
basins.basins[0].nextDown=99;
basins.tiles[0].basinIds.push(2);
assert.equal(ref.basin(1).nextDown,2);
assert.deepEqual(ref.basinTile("a").basinIds,[1]);
const a=ref.basinTile("a");a.basinIds.push(42);
assert.deepEqual(ref.basinTile("a").basinIds,[1]);
const absent=createIntegratedGeographyReference(earth,datasets);
assert.equal(absent.basinTile("a"),null);
assert.equal(absent.basin(1),null);
assert.equal(absent.basinTerminal(1),null);
assert.throws(()=>ref.basinTile("invalid"));
assert.throws(()=>createIntegratedGeographyReference(earth,datasets,basins));
const restored={...basins,basins:[{id:1,nextDown:2,areaKm2:1,upstreamAreaKm2:2},{id:2,nextDown:0,areaKm2:3,upstreamAreaKm2:4}],tiles:[{id:"a",basinIds:[1]},{id:"b",basinIds:[]},{id:"c",basinIds:[1,2]}]};
const asyncRef=await loadIntegratedGeographyReference(earth,["climate"],async()=>datasets.climate,async()=>restored);
for(const id of ["a","b","c"]){
  assert.deepEqual(asyncRef.get(id,"climate"),ref.get(id,"climate"));
  assert.deepEqual(asyncRef.basinTile(id),ref.basinTile(id));
}
assert.equal((await loadIntegratedGeographyReference(earth,["climate"],async()=>datasets.climate)).basinTile("a"),null);
console.log("Integrated geography and optional Level 6 basin reference tests passed");

const landRef=createIntegratedGeographyReference(earth,{terrain:{tiles:[{id:"a",landSampleCount:2,landElevationM:-10,landReliefM:20,landTerrainEstimate:"plain"},{id:"b",landSampleCount:0,landElevationM:null,landReliefM:null,landTerrainEstimate:null},{id:"c",terrainEstimate:"mountain"}]}});
assert.deepEqual(landRef.landTerrain("a"),{sampleCount:2,elevationM:-10,reliefM:20,terrainEstimate:"plain"});
assert.equal(landRef.landTerrain("b").elevationM,null);
assert.equal(landRef.landTerrain("c"),null);
assert.throws(()=>absent.basinTile("invalid"));

const resourceRows=earth.tiles.map(t=>({id:t.id,coverage:"unknown",mineralOccurrenceIds:t.id==="a"?["mrds:1"]:[],coalMineIds:[],petroleumAssessmentProvinceIds:[]}));
const resourceRef=createIntegratedGeographyReference(earth,{resources:{tiles:resourceRows}});
assert.deepEqual(resourceRef.resourceEvidence("a").mineralOccurrenceIds,["mrds:1"]);
assert.equal(resourceRef.resourceEvidence("b").coverage,"unknown");
assert.equal(absent.resourceEvidence("a"),null);
assert.throws(()=>resourceRef.resourceEvidence("invalid"));
assert.throws(()=>resourceRef.resourceEvidence("a").mineralOccurrenceIds.push("mrds:2"));
