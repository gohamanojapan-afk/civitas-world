// SM-01 section 15: required conditions are separate from probability.
export function evaluateConditions(conditions) {
 if (!Array.isArray(conditions) || conditions.length===0) throw new TypeError('explicit conditions required');
 const seen=new Set();
 for(const c of conditions) {
  if(!c || typeof c.id!=='string' || !c.id || typeof c.met!=='boolean' || seen.has(c.id)) throw new TypeError('invalid or duplicate condition');
  seen.add(c.id);
 }
 return {eligible:conditions.every(c=>c.met),unmet:conditions.filter(c=>!c.met).map(c=>c.id)};
}
// A tendency is not a probability or a hazard. The owning model supplies a rate.
export function describeStochasticLaw({conditions,hazardPerYear,effects}) {
 const result=evaluateConditions(conditions);
 if(!Number.isFinite(hazardPerYear)||hazardPerYear<0) throw new RangeError('invalid annual hazard');
 if(!Array.isArray(effects)||effects.some(e=>typeof e!=='string'||!e)) throw new TypeError('invalid effect identifiers');
 return {...result,hazard:result.eligible?hazardPerYear:0,hazardUnit:'year^-1',effects:result.eligible?[...effects]:[]};
}
