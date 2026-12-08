import {moveReligiousPopulation,applyReligiousVitalFlows,validateReligiousPopulation} from './religious-population.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {populationAfterFlows,ageOneYear} from '../engine/src/models/sm03.mjs'
// SM03 §§1–6,15–25. Existing mutually exclusive groups, optional single-year
// cohorts (oldest open-ended). Group allocation is explicit and authorized.
// Group totals are subordinate to the permanent-tile population ledger.
// All terms are nonnegative safe integers. A single final sum check
// detects overflow; no cancellation or intermediate unsafe value can
// return to the valid range. Preserve per-term validation.
function sum(a){let n=0;for(let i=0;i<a.length;i++)if(i in a)n+=count(a[i],'population');return count(n,'population sum')}
function groups(world){const rows=world.entities?.populationGroups;if(rows===undefined)return null;if(!Array.isArray(rows))throw new RangeError('invalid group registry');if(!rows.length)return null;const m=new Map(),tiles=new Set(world.tiles.map(t=>t.id));for(const g of rows){if(typeof g.id!=='string'||!g.id||m.has(g.id)||!tiles.has(g.tileId))throw new RangeError('invalid group identity');count(g.population,'group population');if(g.cohorts!==undefined&&(!Array.isArray(g.cohorts)||g.cohorts.length<76||sum(g.cohorts)!==g.population))throw new RangeError('invalid cohorts');m.set(g.id,g)}return m}
export function validateAnnualPopulationGroups(world,ledger){
 const m=groups(world);if(!m)return
 validateGroupTotals(m,ledger)
}
function validateGroupTotals(m,ledger){
 const totals=new Map()
 for(const g of m.values()){if(!ledger.population.has(g.tileId))throw new RangeError('group outside ledger');totals.set(g.tileId,count((totals.get(g.tileId)??0)+g.population,'tile population'))}
 for(const [id,n] of ledger.population)if((totals.get(id)??0)!==n)throw new RangeError('group/ledger population mismatch')
}
export function updateAnnualPopulationGroups(openingWorld,closingWorld,openingLedger,closingLedger,requests,transfers,plan){
 const m=groups(openingWorld)
 if(!m){if(plan!==undefined)throw new RangeError('no existing group registry');return}
 validateGroupTotals(m,openingLedger)
 validateReligiousPopulation(openingWorld)
 if(!plan||!Array.isArray(plan.vital)||!Array.isArray(plan.moves)||Object.keys(plan).some(k=>!['vital','moves'].includes(k)))throw new RangeError('explicit group allocation required')
 const closing=groups(closingWorld),vitals=new Map(),tiles=new Map()
 for(const r of plan.vital){if(!m.has(r.id)||vitals.has(r.id)||Object.keys(r).some(k=>!['id','births','deaths','cohortDeaths'].includes(k)))throw new RangeError('invalid vital allocation');vitals.set(r.id,r);const k=m.get(r.id).tileId,t=tiles.get(k)??{births:0,deaths:0};t.births=count(t.births+count(r.births,'births'),'births');t.deaths=count(t.deaths+count(r.deaths,'deaths'),'deaths');tiles.set(k,t)}
 for(const r of requests){const t=tiles.get(r.id)??{births:0,deaths:0};if(t.births!==r.realized.births||t.deaths!==r.realized.deaths)throw new RangeError('group vital totals mismatch')}
 if(vitals.size!==m.size)throw new RangeError('all groups required')
 // Group moves mirror ordered tile transfers exactly in totals per directed pair.
 const expected=new Map(),actual=new Map(),pair=(a,b)=>JSON.stringify([a,b])
 for(const t of transfers)if(t.kind==='movePopulation'){const k=pair(t.from,t.to);expected.set(k,count((expected.get(k)??0)+t.amount,'moves'))}
 for(const r of plan.moves){
  if(!m.has(r.from)||!m.has(r.to)||r.from===r.to||Object.keys(r).some(k=>!['from','to','amount','cohorts'].includes(k)))throw new RangeError('invalid group move')
  const a=closing.get(r.from),b=closing.get(r.to),amount=count(r.amount,'move')
  const k=pair(a.tileId,b.tileId);if(a.tileId===b.tileId)throw new RangeError('not a tile migration')
  actual.set(k,count((actual.get(k)??0)+amount,'moves'))
  if((a.cohorts===undefined)!==(b.cohorts===undefined))throw new RangeError('incompatible cohort representation')
  if(a.cohorts!==undefined){if(!Array.isArray(r.cohorts)||r.cohorts.length!==a.cohorts.length||a.cohorts.length!==b.cohorts.length||sum(r.cohorts)!==amount)throw new RangeError('invalid migration cohorts');a.cohorts=a.cohorts.map((v,i)=>count(v-r.cohorts[i],'remaining cohort'));b.cohorts=b.cohorts.map((v,i)=>count(v+r.cohorts[i],'arrived cohort'))}
  else if(r.cohorts!==undefined)throw new RangeError('unexpected cohorts')
  moveReligiousPopulation(a,b,amount)
  a.population=populationAfterFlows({population:a.population,births:0,deaths:0,arrivals:0,departures:amount})
  b.population=populationAfterFlows({population:b.population,births:0,deaths:0,arrivals:amount,departures:0})
 }
 for(const k of new Set([...expected.keys(),...actual.keys()]))if((expected.get(k)??0)!==(actual.get(k)??0))throw new RangeError('group migration totals mismatch')
 for(const [id,r] of vitals){const g=closing.get(id);applyReligiousVitalFlows(g,r.births,r.deaths);g.population=populationAfterFlows({population:g.population,births:r.births,deaths:r.deaths,arrivals:0,departures:0});if(g.cohorts!==undefined){if(!Array.isArray(r.cohortDeaths)||r.cohortDeaths.length!==g.cohorts.length||sum(r.cohortDeaths)!==r.deaths)throw new RangeError('cohort death mismatch');g.cohorts=ageOneYear(g.cohorts.map((v,i)=>count(v-r.cohortDeaths[i],'survivors')),r.births)}else if(r.cohortDeaths!==undefined)throw new RangeError('unexpected cohort deaths')}
 // The registry has not changed membership; reuse the validated ID index,
 // but still check all closing cohort totals and the physical ledger.
 for(const g of closing.values()){count(g.population,'group population');if(g.cohorts!==undefined&&sum(g.cohorts)!==g.population)throw new RangeError('invalid cohorts')}
 validateGroupTotals(closing,closingLedger)
 validateReligiousPopulation(closingWorld)
}
