// Local-only bundle of caller-owned reference files; never a save game.
export function readLocalGeographyBundle(doc,earthSha256){
 const allowed=["climate","basins","resources","physical","water","regionCandidate"];
 if(doc?.version!==1||doc.kind!=="civitas-local-geography"||typeof earthSha256!=="string"||!/^[a-f0-9]{64}$/.test(earthSha256)||doc.earthSha256!==earthSha256)throw Error("Local bundle Earth SHA256 mismatch");
 const data=doc.references;
 if(!data||typeof data!=="object"||Array.isArray(data)||!Object.keys(data).length)throw Error("Missing local references");
 for(const [k,v] of Object.entries(data)){
   if(!allowed.includes(k)||!v||typeof v!=="object"||Array.isArray(v))throw Error("Invalid local reference "+k);
   if(k!=="climate"&&v.earthSha256!==earthSha256)throw Error("Local reference Earth SHA256 mismatch: "+k);
   if(k==="climate"&&v.earthSha256!==undefined&&v.earthSha256!==earthSha256)throw Error("Climate Earth SHA256 mismatch");
 }
 if(Boolean(data.physical)!==Boolean(data.water))throw Error("Both transport references required");
 return data;
}
