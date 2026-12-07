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

// SM01 11,15,31: deterministic, reproducible selection among mutually exclusive proposals.
// Rates are supplied by owning laws; no ideological or historical preferences.
// Scope is an explicit competing group, not all world events.
import {competingHazardProbabilities} from '../../engine/src/models/sm01.mjs';
// Convert only explicitly interval-bound proposals, not assessment-only results.
function rateForInterval(c,years){
 if(c?.hazard!==undefined)return c.hazard;
 if(!Number.isFinite(years)||years<0||c?.years!==years||!Number.isFinite(c?.probability)||c.probability<0||c.probability>=1)throw new RangeError('invalid or saturated interval probability');
 if(years===0){if(c.probability!==0)throw new RangeError('nonzero probability in zero interval');return 0;}
 const rate=-Math.log1p(-c.probability)/years;
 if(!Number.isFinite(rate))throw new RangeError('nonfinite equivalent hazard');
 return rate;
}
export function selectCompetingProposal({candidates,years,uniform}){
 if(!Array.isArray(candidates)||!candidates.length)throw new TypeError('candidates');
 if(!Number.isFinite(uniform)||uniform<0||uniform>=1)throw new RangeError('uniform');
 const keys=new Set();
 const rows=candidates.map(input=>{
  const c={...input,hazard:rateForInterval(input,years)};
  if(!c||typeof c.lawId!=='string'||!c.lawId.trim()||typeof c.subjectId!=='string'||!c.subjectId.trim()||typeof c.eligible!=='boolean'||!Number.isFinite(c.hazard)||c.hazard<0||!Array.isArray(c.effects)||c.effects.some(e=>typeof e!=='string'||!e))throw new TypeError('candidate');
  if(c.expectedEffect!==undefined&&(typeof c.expectedEffect!=='string'||!c.expectedEffect||c.eligible&&!c.effects.includes(c.expectedEffect)))throw new RangeError('effect mismatch');
  const key=JSON.stringify([c.lawId,c.subjectId]);
  if(keys.has(key))throw new RangeError('duplicate law and subject');
  keys.add(key);
  return {...c,hazard:c.eligible?c.hazard:0,effects:c.eligible?[...c.effects]:[]};
 }).sort((a,b)=>a.lawId<b.lawId?-1:a.lawId>b.lawId?1:a.subjectId<b.subjectId?-1:a.subjectId>b.subjectId?1:0);
 const p=competingHazardProbabilities(rows.map(c=>c.hazard),years);
 let cumulative=p.none,selected=null;
 if(uniform>=cumulative){
  for(let i=0;i<rows.length;i++){
   cumulative+=p.events[i];
   if(p.events[i]>0&&uniform<cumulative){selected=rows[i];break;}
  }
  // Close the floating-point residual only if there was a nonzero event probability.
  if(selected===null)for(let i=rows.length-1;i>=0;i--)if(p.events[i]>0){selected=rows[i];break;}
 }
 return {noneProbability:p.none,candidates:rows.map((c,i)=>({lawId:c.lawId,subjectId:c.subjectId,probability:p.events[i]})),selected,committed:false};
}

// Runtime adapter: keep the historical prototype draw order (events first, none last)
// while sharing the ME probability kernel and enforcing effect correspondence.
export function selectRuntimeProposal({candidates,years,uniform}){
 if(!Array.isArray(candidates)||!candidates.length)throw new TypeError('candidates');
 if(!Number.isFinite(uniform)||uniform<0||uniform>=1)throw new RangeError('uniform');
 const seen=new Set();
 const rates=candidates.map(c=>{
  if(!c||typeof c.kind!=='string'||!c.kind||typeof c.effect!=='string'||!c.effect||!c.law||typeof c.law.lawId!=='string'||!c.law.lawId||typeof c.law.eligible!=='boolean'||!Number.isFinite(c.law.hazard)||c.law.hazard<0||!Array.isArray(c.law.effects))throw new TypeError('runtime candidate');
  if(seen.has(c.law.lawId))throw new RangeError('duplicate runtime law');
  seen.add(c.law.lawId);
  if(c.law.eligible&&!c.law.effects.includes(c.effect))throw new RangeError('effect mismatch');
  return c.law.eligible?c.law.hazard:0;
 });
 const probabilities=competingHazardProbabilities(rates,years);
 let draw=uniform,selected=null;
 for(let i=0;i<candidates.length;i++){
  if(draw<probabilities.events[i]){selected=candidates[i];break;}
  draw-=probabilities.events[i];
 }
 return {selected,probabilities,committed:false};
}
