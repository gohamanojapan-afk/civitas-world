const id=x=>{if(typeof x!=='string'||!x.trim())throw new TypeError('id');return x};
const time=x=>{if(!Number.isFinite(x))throw new TypeError('time');return x};
export const historyLayers=Object.freeze(['EVENT','NEWS','LEGACY','CHRONICLE','HISTORIA']);
export const historyFields=Object.freeze(['state','politics','dynasty','diplomacy','military','religion','ideology','economy','finance','population','ethnicity','science','medicine','environment','culture','society']);
export const causalKinds=Object.freeze(['direct','promoting','background','inhibiting']);
const ids=x=>{if(!Array.isArray(x))throw new TypeError('ids');return [...new Set(x.map(id))]};
export function describeHistoricalEvent(x){
 const start=time(x.start),end=x.end==null?null:time(x.end);
 if(end!==null&&end<start)throw new RangeError('end');
 const fields=ids(x.fields);if(!fields.length||fields.some(f=>!historyFields.includes(f)))throw new TypeError('fields');
 return {lawId:'WL-SM18-EVENT',hazard:null,eventId:id(x.eventId),start,end,fields,regionIds:ids(x.regionIds),affectedRegionIds:ids(x.affectedRegionIds),subjectIds:ids(x.subjectIds),permanent:true,effects:[]};
}
export function proposeHistoricalCause(x){
 const from=id(x.from),to=id(x.to);
 if(from===to||time(x.fromTime)>time(x.toTime))throw new RangeError('causal order');
 if(!causalKinds.includes(x.kind))throw new TypeError('kind');
 if(!Array.isArray(x.edges))throw new TypeError('edges');
 const graph=new Map();for(const e of x.edges){const a=id(e.from),b=id(e.to);if(!graph.has(a))graph.set(a,[]);graph.get(a).push(b)}
 const seen=new Set(),stack=[to];while(stack.length){const a=stack.pop();if(a===from)throw new RangeError('cycle');if(seen.has(a))continue;seen.add(a);stack.push(...(graph.get(a)||[]))}
 const evidenceId=x.evidenceId==null?null:id(x.evidenceId);
 return {lawId:'WL-SM18-CAUSE',hazard:null,from,to,kind:x.kind,evidenceId,effects:evidenceId?['propose-causal-link']:[]};
}
export function describeHistoryLayer(x){if(!historyLayers.includes(x.layer))throw new TypeError('layer');return {lawId:'WL-SM18-LAYER',hazard:null,layer:x.layer,eventId:id(x.eventId),mandatoryPromotion:false,effects:[]}}
