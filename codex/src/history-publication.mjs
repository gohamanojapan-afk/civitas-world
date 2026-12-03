const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const num=x=>{if(!Number.isFinite(x))throw new TypeError('number');return x};
export const perspectives=Object.freeze(['omniscient','contemporary','official-state','ethnic','religious','research']);
export function buildHistoria(x){
 if(!perspectives.includes(x.perspective)||!Array.isArray(x.events))throw new TypeError('history');
 const cutoff=num(x.asOf),seen=new Set(),entries=[];
 for(const e of x.events){const eventId=id(e.eventId),at=num(e.at),availableAt=num(e.availableAt);if(seen.has(eventId))throw new RangeError('duplicate event');seen.add(eventId);if(at>cutoff||x.perspective!=='omniscient'&&availableAt>cutoff)continue;if(!Array.isArray(e.perspectives))throw new TypeError('perspectives');if(x.perspective!=='omniscient'&&!e.perspectives.includes(x.perspective))continue;entries.push({eventId,at,text:id(e.recordedText),eraId:id(e.eraId)})}
 entries.sort((a,b)=>a.at-b.at||(a.eventId<b.eventId?-1:a.eventId>b.eventId?1:0));
 const chapters=[];for(const e of entries){let c=chapters.at(-1);if(!c||c.eraId!==e.eraId){c={eraId:e.eraId,entries:[]};chapters.push(c)}c.entries.push(e)}
 return {lawId:'WL-SM18-HISTORIA',hazard:null,perspective:x.perspective,asOf:cutoff,chapters,externalAIRequired:false,effects:[]};
}
export function proposeWorldRecord(x){
 const value=num(x.value),prior=x.prior==null?null:num(x.prior.value);
 if(x.prior&&(id(x.prior.metricId)!==id(x.metricId)||id(x.prior.unit)!==id(x.unit)))throw new RangeError('incomparable record');
 return {lawId:'WL-SM18-WORLD-RECORD',hazard:null,metricId:id(x.metricId),unit:id(x.unit),subjectId:id(x.subjectId),evidenceId:id(x.evidenceId),at:num(x.at),value,retainPriorRecords:true,effects:prior===null||value>prior?['propose-record-update']:[]};
}
export function searchHistoricalEncyclopedia(x){
 if(!Array.isArray(x.entries))throw new TypeError('entries');
 const q=id(x.query).toLowerCase(),seen=new Set(),matches=[];
 for(const e of x.entries){const k=id(e.subjectId);if(seen.has(k))throw new RangeError('duplicate subject');seen.add(k);const name=id(e.name);if(!Array.isArray(e.relatedIds))throw new TypeError('relatedIds');if(name.toLowerCase().includes(q)||k.toLowerCase().includes(q))matches.push({subjectId:k,name,kind:id(e.kind),status:id(e.status),relatedIds:[...new Set(e.relatedIds.map(id))]})}
 return {lawId:'WL-SM18-ENCYCLOPEDIA',hazard:null,matches,effects:[]};
}
