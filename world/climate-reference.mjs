// GEO-04: caller-supplied modern climate reference, never a historical state.
export function createClimateReference(earth,doc){
 const ids=new Set(earth.tiles.map(t=>t.id)),by=new Map();
 if(ids.size!==earth.tiles.length||typeof doc?.source!=="string"||!doc.source.trim()||!Array.isArray(doc.tiles)||doc.tiles.length!==ids.size)throw Error("Climate identity/source missing");
 for(const row of doc.tiles){
   if(!ids.has(row.id)||by.has(row.id))throw Error("Climate tile identity mismatch");
   for(const [monthly,annual,lo,hi,divisor] of [["monthlyTemperatureC","annualTemperatureC",-90,65,12],["monthlyPrecipitationMm","annualPrecipitationMm",0,12000,1]]){
     const values=row[monthly];
     if(!Array.isArray(values)||values.length!==12||values.some(v=>v!==null&&(!Number.isFinite(v)||v<lo||v>hi)))throw Error("Invalid monthly climate value");
     const expected=values.includes(null)?null:values.reduce((s,v)=>s+v,0)/divisor;
     if(expected===null?row[annual]!==null:!Number.isFinite(row[annual])||Math.abs(row[annual]-expected)>.011)throw Error("Climate annual aggregation mismatch");
   }
   by.set(row.id,structuredClone(row));
 }
 return Object.freeze({source:doc.source,get:id=>by.has(id)?structuredClone(by.get(id)):null,
   value(id,variable,month=0){
     if(!["temperature","precipitation"].includes(variable)||!Number.isInteger(month)||month<0||month>12)throw Error("Invalid climate selector");
     const row=by.get(id);if(!row)return null;
     const temp=variable==="temperature";
     return month===0?row[temp?"annualTemperatureC":"annualPrecipitationMm"]:row[temp?"monthlyTemperatureC":"monthlyPrecipitationMm"][month-1];
   }
 });
}
