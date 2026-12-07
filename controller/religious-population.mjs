// SM09 15,23–25: sparse primary affiliation stocks subordinate to group population.
// Missing historical data means unclassified/unaffiliated in this prototype.
// Births/deaths/migration use proportional allocation (age/faith correlation unavailable).
import {proportionalIntegerAllocation} from '../engine/src/models/sm08.mjs'
import {doctrineDistance} from '../engine/src/models/sm09.mjs'
import {configuredFaithPropagation} from '../engine/src/models/configured-religion.mjs'
import {evaluateAffiliationTransition} from '../codex/src/religious-affiliation-laws.mjs'
import {seededScenarioDraw} from './seeded-draw.mjs'
export const UNAFFILIATED='unaffiliated'
const count=n=>{if(!Number.isSafeInteger(n)||n<0)throw RangeError('affiliation count');return n}
const sum=a=>a.reduce((s,n)=>count(s+count(n)),0)
export function affiliationStocks(group){
 const rows=group.religiousAffiliations??(group.population?[{religionId:UNAFFILIATED,population:group.population}]:[])
 if(!Array.isArray(rows))throw RangeError('affiliation stocks')
 const m=new Map()
 for(const r of rows){if(typeof r.religionId!=='string'||!r.religionId||m.has(r.religionId))throw RangeError('duplicate affiliation');m.set(r.religionId,count(r.population))}
 if(sum([...m.values()])!==count(group.population))throw RangeError('affiliation population mismatch')
 return m
}
function store(g,m){g.religiousAffiliations=[...m].filter(([,n])=>n>0).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([religionId,population])=>({religionId,population}))}
function allocate(n,m){const ids=[...m.keys()].sort(),weights=ids.map(id=>m.get(id));if(n===0)return new Map();if(!sum(weights))return new Map([[UNAFFILIATED,n]]);const a=proportionalIntegerAllocation(n,weights);return new Map(ids.map((id,i)=>[id,a[i]]))}

export function moveReligiousPopulation(a,b,n){
 if(a.religiousAffiliations===undefined&&b.religiousAffiliations===undefined)return
 const from=affiliationStocks(a),to=affiliationStocks(b);count(n);if(n>a.population)throw RangeError('affiliation migration exceeds residents')
 for(const [id,k] of allocate(n,from)){from.set(id,from.get(id)-k);to.set(id,count((to.get(id)??0)+k))}
 store(a,from);store(b,to)
}
export function applyReligiousVitalFlows(g,births,deaths){
 if(g.religiousAffiliations===undefined)return
 const m=affiliationStocks(g);count(births);count(deaths);if(deaths>g.population)throw RangeError('affiliation deaths exceed residents')
 const children=allocate(births,m)
 for(const [id,n] of allocate(deaths,m))m.set(id,m.get(id)-n)
 for(const [id,n] of children)m.set(id,count((m.get(id)??0)+n))
 store(g,m)
}
export function validateReligiousPopulation(world){
 const ids=new Set((world.entities?.religions??[]).map(r=>r.id))
 if(ids.has(UNAFFILIATED))throw RangeError('reserved affiliation ID')
 for(const g of world.entities?.populationGroups??[])if(g.religiousAffiliations!==undefined)for(const id of affiliationStocks(g).keys())if(id!==UNAFFILIATED&&!ids.has(id))throw RangeError('unknown primary religion')
}
// Explicit conversion uses the existing conservation law. Only these counts
// change, never population, cohorts, citizenship or faith strength.
export function convertPrimaryAffiliation(g,from,to,probability,assessmentRef){
 if(from===to||typeof from!=='string'||typeof to!=='string'||!Number.isFinite(probability)||probability<0||probability>1)throw RangeError('conversion')
 const m=affiliationStocks(g),a=m.get(from)??0,b=m.get(to)??0
 if(a===0)return 0
 // Include nonaffiliation even when both parties are religions.
 const ids=[...new Set([from,to,UNAFFILIATED])],rows=ids.map((id,i)=>ids.map((_,j)=>i===j?1:0))
 rows[0][0]=1-probability;rows[0][1]=probability
 const result=evaluateAffiliationTransition({groupId:g.id,populationRef:g.id,assessmentRef,affiliationIds:ids,unaffiliatedId:UNAFFILIATED,population:ids.map(id=>m.get(id)??0),transitionRows:rows,conditions:[{id:'explicit-conversion',met:true}],hazardPerYear:0})
 for(let i=0;i<ids.length;i++)m.set(ids[i],result.proposedPopulation[i])
 store(g,m);return (m.get(to)??0)-b
}
// Snapshot opening-of-phase stocks so new converts do not propagate again
// within the same year. Realized bilateral exchanges are supplied by the
// existing verified barter planner, never inferred from a treaty or border.
export function applyPrototypeAffiliation(world,exchanges=[]){
 if(!Array.isArray(exchanges))throw RangeError('religious contact exchanges')
 const tiles=new Map(world.tiles.map(t=>[t.id,t])),religions=new Map(),local=new Map(),resident=new Map(),totals=new Map(),contacts=new Map()
 const add=(map,tile,id)=>{if(!map.has(tile))map.set(tile,new Set());map.get(tile).add(id)}
 for(const r of world.entities?.religions??[])if(r.status==='active'&&r.formedYear<world.year){religions.set(r.id,r);add(local,r.originTileId,r.id)}
 for(const g of world.entities?.populationGroups??[]){
  totals.set(g.tileId,count((totals.get(g.tileId)??0)+g.population))
  for(const [id,n] of affiliationStocks(g))if(n>0&&religions.has(id)){
   add(local,g.tileId,id)
   if(!resident.has(g.tileId))resident.set(g.tileId,new Map())
   const m=resident.get(g.tileId);m.set(id,count((m.get(id)??0)+n))
  }
 }
 for(const x of exchanges){
  if(!x||!tiles.has(x.donor)||!tiles.has(x.recipient)||x.donor===x.recipient||!Number.isFinite(x.food)||x.food<=0||!Number.isFinite(x.goods)||x.goods<=0)throw RangeError('invalid religious trade contact')
  add(contacts,x.donor,x.recipient);add(contacts,x.recipient,x.donor)
 }
 // One sampled trading partner per destination/year; no all-pairs expansion.
 // Contact is scaled by the actual source believer share, not trade volume.
 const remote=new Map()
 for(const [id,neighbors] of contacts){
  const sources=[...neighbors].filter(k=>resident.has(k)).sort()
  if(!sources.length)continue
  const source=sources[Math.floor(seededScenarioDraw(world.seed,world.year,id,'religious-contact-source')*sources.length)]
  const m=resident.get(source),rows=[...m.keys()].sort()
  const target=rows[Math.floor(seededScenarioDraw(world.seed,world.year,id,'religious-contact-faith')*rows.length)]
  remote.set(id,{id:target,share:m.get(target)/totals.get(source),source})
 }
 const candidates=new Map()
 for(const id of new Set([...local.keys(),...remote.keys()])){
  const rows=[...(local.get(id)??[])].sort().map(religionId=>({id:religionId,share:1,source:id}))
  const r=remote.get(id);if(r&&!rows.some(v=>v.id===r.id))rows.push(r)
  rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);candidates.set(id,rows)
 }
 for(const g of world.entities?.populationGroups??[]){
  const p=tiles.get(g.tileId)?.annualSocial,rows=candidates.get(g.tileId)??[]
  if(!p||!rows.length||!g.population)continue
  const exposure=rows[Math.floor(seededScenarioDraw(world.seed,world.year,g.id,'affiliation-target')*rows.length)]
  const target=religions.get(exposure.id)
  const m=affiliationStocks(g)
  let source=(m.get(UNAFFILIATED)??0)>0?UNAFFILIATED:target.parentReligionId,compatibility=.5
  // When no unaffiliated or parent believers remain, sample an existing
  // affiliation by its actual population. Doctrine distance is a provisional
  // compatibility proxy, not a mandatory conversion or loss of belief.
  if(!(m.get(source)??0)){
   const eligible=[...m].filter(([id,n])=>id!==target.id&&religions.has(id)&&n>0&&Array.isArray(religions.get(id).doctrine)&&Array.isArray(target.doctrine)).sort(([a],[b])=>a<b?-1:a>b?1:0)
   const total=sum(eligible.map(([,n])=>n))
   if(!total)continue
   let draw=seededScenarioDraw(world.seed,world.year,g.id,'affiliation-source')*total
   for(const [id,n] of eligible){if(draw<n){source=id;break}draw-=n}
   compatibility=1-doctrineDistance(religions.get(source).doctrine,target.doctrine,Array(12).fill(1/12))
  }
  const n=source&&source!==target.id?(m.get(source)??0):0
  if(!n)continue
  const probability=configuredFaithPropagation({current:0,mission:p.faith,trust:p.religiousTrust,contact:p.social[0]*exposure.share,compatibility,years:1,compatibilityScale:1,trustScale:1})
  const expected=n*probability,whole=Math.floor(expected),amount=whole+Number(seededScenarioDraw(world.seed,world.year,g.id,'affiliation-rounding')<expected-whole)
  if(amount)convertPrimaryAffiliation(g,source,target.id,amount/n,JSON.stringify(['affiliation',g.id,world.year,exposure.source]))
 }
 validateReligiousPopulation(world)
}
