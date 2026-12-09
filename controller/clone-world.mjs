// Fast detached copy for the scenario's plain JSON-like world.
// Preserve aliases and cycles, undefined, -0, and sparse arrays; fall back
// to the native structured clone for other shapes. No shared mutable rows.
const immutableEvents=new WeakSet()
function freezeEvent(v){
 if(v===null||typeof v!=='object'||Object.isFrozen(v))return v
 for(const x of Object.values(v))freezeEvent(x)
 return Object.freeze(v)
}
// Opt-in append-only chronicle. Detach new event rows from other live
// objects before freezing; historical rows can then be shared safely.
export function sealScenarioChronicle(world){
 const rows=world.annualChronicle??[]
 for(let i=0;i<rows.length;i++)if(!immutableEvents.has(rows[i])){
  const event=freezeEvent(structuredClone(rows[i]))
  immutableEvents.add(event);rows[i]=event
 }
}
export function cloneScenarioWorld(world,{shareImmutableHistory=false}={}){
 const seen=new WeakMap(),unsupported={}
 function copy(v){
  if(v===null||typeof v!=='object'){
   if(typeof v==='function'||typeof v==='symbol')throw unsupported
   return v
  }
  if(shareImmutableHistory&&immutableEvents.has(v))return v
  if(seen.has(v))return seen.get(v)
  if(Array.isArray(v)){
   if(Object.getPrototypeOf(v)!==Array.prototype)throw unsupported
   const out=new Array(v.length);seen.set(v,out)
   for(const k of Object.keys(v)){
    if(k==='__proto__')throw unsupported
    const x=v[k];out[k]=x!==null&&typeof x==='object'?copy(x):copyScalar(x)
   }
   return out
  }
  if(Object.getPrototypeOf(v)!==Object.prototype)throw unsupported
  const out={};seen.set(v,out)
  for(const k of Object.keys(v)){
   if(k==='__proto__')throw unsupported
   const x=v[k];out[k]=x!==null&&typeof x==='object'?copy(x):copyScalar(x)
  }
  return out
 }
 function copyScalar(x){if(typeof x==='function'||typeof x==='symbol')throw unsupported;return x}
 try{return copy(world)}catch(e){if(e!==unsupported)throw e;return structuredClone(world)}
}
