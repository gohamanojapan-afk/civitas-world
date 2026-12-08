export const PARAMETER_STATES=Object.freeze(['FIXED','PROVISIONAL','CALIBRATED','VALIDATED','EXPERIMENTAL'])
export function validateParameter(p){
 if(!p||!['id','meaning','unit','scope'].every(k=>typeof p[k]==='string'&&p[k].trim()))throw new TypeError('missing metadata')
 if(!PARAMETER_STATES.includes(p.status)||![p.value,p.min,p.max].every(Number.isFinite)||p.min>p.value||p.value>p.max)throw new RangeError('invalid parameter')
 if(!Array.isArray(p.history)||p.history.length===0||p.history.some(h=>!h||typeof h.reason!=='string'||!h.reason.trim()||!Number.isFinite(h.value)))throw new TypeError('missing history')
 if(p.history.at(-1).value!==p.value)throw new RangeError('history mismatch')
 return true
}
export function validateParameterRegistry(entries){
 const ids=new Set();for(const p of entries){validateParameter(p);if(ids.has(p.id))throw new RangeError('duplicate parameter');ids.add(p.id)}return true
}

// Static model reference data are validated once; each consumer receives
// a fresh values object and retains its model-specific override checks.
export function prepareParameterDefaults(entries,include=()=>true){
 validateParameterRegistry(entries)
 const defaults=Object.fromEntries(entries.filter(include).map(p=>[p.id.slice(5),p.value]))
 for(const p of entries){for(const row of p.history)Object.freeze(row);Object.freeze(p.history);Object.freeze(p)}
 Object.freeze(entries)
 return Object.freeze(defaults)
}
