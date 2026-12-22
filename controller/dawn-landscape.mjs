// DC005–008. Closed landscape of local patches. All constants provisional.
// Reuse DC004 habitat, guilds, resource and integer population kernels; new
// simultaneous residence movement and temporary carnivore prey requests.
import {deriveEcologyHabitat,initializeEcology,guilds,ecologyWindow} from './dawn-ecology.mjs'
import {deriveHabitatPatches} from './dawn-habitat-patches.mjs'
import {shareResource,replenishBiomass,integerExpectation,populationAfterEcology} from '../engine/src/models/ecosystem.mjs'
import {count} from '../engine/src/models/numeric.mjs'
import {resolveLionParameters} from './dawn-lion-parameters.mjs'
const P=['grass','browse','forbs'], G=guilds, H=G.slice(0,3)
const clamp=x=>Math.max(0,Math.min(1,x))
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const obj=(keys,vals)=>Object.fromEntries(keys.map((k,i)=>[k,vals[i]]))
const fit=(p,g)=>clamp((p.water-g.minWater)/.12)*clamp(p.thermal*1.5)
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
// Fast deterministic keyed draws, shared across A–D; intentionally distinct
// from v1 SHA draws. No time/order-dependent RNG; not cryptographic.
function draw(seed,key,q,g,event){let x=(key^Math.imul(seed,0x9e3779b1)^Math.imul(q+1,0x85ebca6b)^Math.imul(g+1,0xc2b2ae35)^Math.imul(event+1,0x27d4eb2d))>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
const round=(n,seed,p,q,g,e)=>integerExpectation(n,draw(seed,p.key,q,g,e))
export const arms=Object.freeze({A:{herb:false,carn:false,avoid:false},B:{herb:true,carn:false,avoid:false},C:{herb:true,carn:true,avoid:false},D:{herb:true,carn:true,avoid:true}})
const edgeCost=(a,b)=>a.tileId===b.tileId ? .07 : .23
export function buildDawnLandscape(earth,runtime,tileIds){
 const lookup=new Map(earth.tiles.map(t=>[t.id,t])),ids=[...tileIds].sort()
 if(new Set(ids).size!==ids.length)throw Error('duplicate tile')
 const tiles=[],patches=[]
 for(const id of ids){
  const t=lookup.get(id);if(!t)throw Error('unknown tile '+id)
  const ref=runtime.tile(id),h=deriveEcologyHabitat(t,ref)
  const indices=[]
  for(const p of deriveHabitatPatches(h)){
   // Inactive and zero-biomass land remains mapped as a transit/residual
   // area, never an animal residence. No invented oasis.
   if(p.kind==='inactive-residual'||sum(Object.values(p.capacity))===0)continue
   indices.push(patches.length);patches.push({...p,key:hash(p.id),fits:G.map(g=>fit(p,g)),capacityArray:P.map(k=>p.capacity[k])})
  }
  tiles.push({id,lat:t.lat,lon:t.lon,ring:t.ring,areaKm2:h.areaKm2,neighbors:t.neighbors.filter(n=>ids.includes(n)&&lookup.get(n)?.neighbors.includes(id)).sort(),indices,forageAreaKm2:sum(indices.map(i=>patches[i].areaKm2)),river:h.river})
 }
 const tm=new Map(tiles.map(t=>[t.id,t]))
 for(const t of tiles)for(const i of t.indices)patches[i].neighbors=[...t.indices,...t.neighbors.flatMap(n=>tm.get(n).indices)].filter(j=>j!==i).sort((a,b)=>a-b)
 return {earthSource:earth.source,tiles,patches}
}
export function initializeDawn(land,{seed=42,seedScale=1,arm='D',lionParameters}={}){
 if(!arms[arm])throw Error('unknown arm')
 count(seed,'seed')
 return {quarter:0,seed,arm,plants:land.patches.map(p=>{const s=initializeEcology(p,{seedScale});return P.map(k=>s.plants[k])}),animals:land.patches.map(p=>{const s=initializeEcology(p,{seedScale});return G.map(g=>s.animals[g.id])}),pressure:land.patches.map(()=>0),...(lionParameters===undefined?{}:{lionParameters:resolveLionParameters(lionParameters)})}
}
function preySupply(p,a,g){
 return sum(H.map((h,i)=>a[i]*h.carcassKg*g.prey[h.id]*.16*a[i]/Math.max(1,a[i]+p.areaKm2*h.refugeDensity)))
}
const foodSupply=(p,stock,g,q)=>sum(P.map((k,i)=>Math.min(stock[i]+(p.capacityArray[i]-stock[i])*p.regeneration[q%4],(stock[i]+(p.capacityArray[i]-stock[i])*p.regeneration[q%4])*g[k]*3)))
function residenceScore(p,stock,a,g,j,q,risk,avoid){
 if(!p.fits[j])return 0
 const supply=j<3?foodSupply(p,stock,g,q):preySupply(p,a,g)
 const demand=(a[j]+Math.max(2,supply/g.foodKg*.15))*g.foodKg
 const resource= Math.min(1.5,supply/demand)
 return p.fits[j]*resource*(j<3&&avoid?1/(1+4*risk):1)
}
export function stepDawn(land,s,{lionDiagnostics=false}={}){
 const {patches:ps}=land, n=ps.length,q=s.quarter,seed=s.seed,policy=arms[s.arm]
 if(!policy)throw Error('invalid arm')
 // Match starting stocks, geography and RNG across experiments; apply only
 // the recorded post-initialization parameters. No global guild mutation.
 const experimental=s.lionParameters===undefined?null:resolveLionParameters(s.lionParameters)
 const G=experimental?[...guilds.slice(0,4),{...guilds[4],...experimental}]:guilds,C=G.slice(3)
 const animals=s.animals.map(a=>a.slice()),moveDeaths=Array(5).fill(0),moves=Array(5).fill(0),crossTile=Array(5).fill(0),recolonized=Array(5).fill(0)
 // Simultaneous single-edge moves against opening snapshot; destination may
 // be empty but must have positive fitness and resource. No outside world.
 const scores=ps.map((p,i)=>G.map((g,j)=>residenceScore(p,s.plants[i],s.animals[i],g,j,q,s.pressure[i],policy.avoid)))
 for(let i=0;i<n;i++)for(let j=0;j<5;j++){
  if(!(j<3?policy.herb:policy.carn)||!s.animals[i][j])continue
  let best=-1,adv=0
  for(const k of ps[i].neighbors){const x=scores[k][j]-scores[i][j]-edgeCost(ps[i],ps[k]);if(x>adv){adv=x;best=k}}
  if(best<0)continue
  const moved=round(s.animals[i][j]*(j<3 ? .10 : .15)*clamp(adv),seed,ps[i],q,j,0)
  const loss=round(moved*(ps[i].tileId===ps[best].tileId ? .005 : .03),seed,ps[i],q,j,1)
  animals[i][j]-=moved;animals[best][j]+=moved-loss;moves[j]+=moved;moveDeaths[j]+=loss
  if(ps[i].tileId!==ps[best].tileId)crossTile[j]+=moved
 }
 for(let i=0;i<n;i++)for(let j=0;j<5;j++)if(!s.animals[i][j]&&animals[i][j])recolonized[j]++
 const plantClosing=[],food=ps.map(()=>Array(5).fill(0)),killed=ps.map(()=>Array(3).fill(0)),requests=ps.map(()=>[]),territory=ps.map(()=>[0,0]),pressure=ps.map(()=>0)
 let grown=0,plantConsumed=0,carcassProduced=0,carcassConsumed=0,travelFoodCost=0,visits=0
 // Local plant stocks, shared by all herbivores physically residing here.
 for(let i=0;i<n;i++){
  const a=animals[i],p=ps[i],closing=[]
  for(let k=0;k<3;k++){
   const growth=replenishBiomass(s.plants[i][k],p.capacityArray[k],p.regeneration[q%4]),available=s.plants[i][k]+growth
   const eaten=shareResource(available,H.map((g,j)=>a[j]*g.foodKg*g[P[k]]))
   grown+=growth;plantConsumed+=sum(eaten);closing.push(Math.max(0,available-sum(eaten)))
   for(let j=0;j<3;j++)food[i][j]+=eaten[j]
  }
  plantClosing.push(closing)
 }
 // Carnivore residence != foraging location. One temporary destination per
 // quarter; up to 60% of demand, never duplicates animals or food demand.
 // Can hunt in dry patches with prey despite inadequate residential water.
 for(let i=0;i<n;i++)for(let c=0;c<2;c++){
  const j=c+3,g=C[c],pop=animals[i][j];if(!pop)continue
  const own=preySupply(ps[i],animals[i],g)/Math.max(1,pop*g.foodKg)
  let best=-1,adv=0
  if(policy.carn)for(const k of ps[i].neighbors){
   if(ps[k].water<g.minWater*.35)continue // temporary water tolerance, provisional
   const score=preySupply(ps[k],animals[k],g)/Math.max(1,(animals[k][j]+pop*.6)*g.foodKg)-edgeCost(ps[i],ps[k])
   if(score-own>adv){adv=score-own;best=k}
  }
  const share=best<0?0:.6*clamp(adv)
  if(share>0){requests[best].push({home:i,c,eff:pop*share,demand:pop*share*g.foodKg,cost:edgeCost(ps[i],ps[best])});visits+=pop*share}
  requests[i].push({home:i,c,eff:pop*(1-share),demand:pop*(1-share)*g.foodKg,cost:0})
 }
 // Allocate territory among requesting same-guild home populations, each
 // patch area counted once per guild. Predation demand is allocated against
 // each prey stock once; edible mass shared back to residence.
 for(let i=0;i<n;i++){
  const p=ps[i],a=animals[i],req=requests[i]
  if(!req.length)continue
  const efforts=[0,0]
  for(const r of req)efforts[r.c]+=r.eff
  for(const r of req)if(efforts[r.c]>0)territory[r.home][r.c]+=p.areaKm2*r.eff/efforts[r.c]
  const weights=req.map(r=>H.map((g,j)=>a[j]*g.carcassKg*C[r.c].prey[g.id]))
  const weightTotals=weights.map(sum)
  for(let j=0;j<3;j++){
   const g=H[j],demands=req.map((r,k)=>weightTotals[k]?r.demand*weights[k][j]/weightTotals[k]:0),wanted=sum(demands)
   const refuge=a[j]/Math.max(1,a[j]+p.areaKm2*g.refugeDensity)
   const maxKills=Math.min(a[j],round(a[j]*.16*refuge,seed,p,q,j,2))
   const kills=Math.min(maxKills,round(Math.min(maxKills,wanted/g.carcassKg),seed,p,q,j,3))
   killed[i][j]=kills
   const edible=kills*g.carcassKg,eaten=shareResource(edible,demands)
   carcassProduced+=edible;carcassConsumed+=sum(eaten)
   for(let k=0;k<req.length;k++){const r=req[k],cost=eaten[k]*r.cost;food[r.home][r.c+3]+=eaten[k]-cost;travelFoodCost+=cost}
  }
  pressure[i]=sum(killed[i])/Math.max(1,sum(a.slice(0,3)))
 }
 const births=Array(5).fill(0),deaths=Array(5).fill(0),predated=Array(5).fill(0)
 const lionRows=lionDiagnostics?[]:null
 const closing=animals.map((a,i)=>a.map((opening,j)=>{
  const p=ps[i],g=G[j],prey=j<3?killed[i][j]:0,available=opening-prey,fit=p.fits[j],fed=opening?clamp(food[i][j]/(opening*g.foodKg)):0
  const natural=round(available*g.death,seed,p,q,j,4),stress=round((available-natural)*g.stress*(1-fed*fit)**2,seed,p,q,j,5),survivors=available-natural-stress
  const range=j<3?p.areaKm2:territory[i][j-3]
  const tf=g.territoryKm2?clamp(1-survivors*g.territoryKm2/Math.max(1,range*fit)):1
  const minBreeders=j===4?(experimental?.minBreeders??2):2
  const born=survivors>=minBreeders?round(survivors*g.birth*fed*fit*tf,seed,p,q,j,6):0
  if(lionRows&&g.id==='lion-type'&&opening){
   const potential=survivors*g.birth*fed*fit
   lionRows.push({patchIndex:i,opening,natural,stress,survivors,born,fed,fit,range,tf,
    waterFactor:clamp((p.water-g.minWater)/.12),thermalFactor:clamp(p.thermal*1.5),
    potentialBirths:potential,territoryBirthLoss:potential*(1-tf),singletonBirthLoss:survivors===1&&minBreeders>1?potential*tf:0})
  }
  births[j]+=born;deaths[j]+=natural+stress;predated[j]+=prey
  return populationAfterEcology({opening,births:born,naturalDeaths:natural,stressDeaths:stress,predated:prey})
 }))
 // Conservation checked at every quarter before allowing checkpoint.
 for(let j=0;j<5;j++){
  const before=sum(s.animals.map(a=>a[j])),after=sum(closing.map(a=>a[j]))
  if(before+births[j]-deaths[j]-predated[j]-moveDeaths[j]!==after)throw Error('landscape population imbalance')
 }
 const beforePlants=sum(s.plants.map(sum)),afterPlants=sum(plantClosing.map(sum))
 if(Math.abs(beforePlants+grown-plantConsumed-afterPlants)>1e-7*Math.max(1,beforePlants+grown)||carcassConsumed>carcassProduced+1e-6)throw Error('resource imbalance')
 return {state:{quarter:q+1,seed,arm:s.arm,plants:plantClosing,animals:closing,pressure,...(experimental?{lionParameters:experimental}:{})},evidence:{births,deaths,predated,moves,moveDeaths,crossTile,recolonized,visits,carcassProduced,carcassConsumed,travelFoodCost},...(lionRows?{lionRows}:{})}
}
export function tileFrame(land,s){
 return land.tiles.map(t=>{
  const a=G.map((g,j)=>sum(t.indices.map(i=>s.animals[i][j]))),plants=sum(t.indices.map(i=>sum(s.plants[i]))),water=sum(t.indices.map(i=>land.patches[i].areaKm2*land.patches[i].water))/Math.max(1,t.forageAreaKm2)
  const preyKg=sum(H.map((g,j)=>a[j]*g.carcassKg)),risk=sum(t.indices.map(i=>s.pressure[i]*sum(s.animals[i].slice(0,3))))/Math.max(1,sum(a.slice(0,3)))
  return [...a,Math.round(plants),Math.round(preyKg),Math.round(water*1000)/1000,Math.round(risk*10000)/10000]
 })
}
export function runDawn(land,{years=300,seed=42,seedScale=1,arm='D',snapshotEvery=25,start,onYear,onLionQuarter,lionParameters}={}){
 count(years,'years');count(snapshotEvery,'snapshot interval');if(!snapshotEvery)throw Error('snapshot interval')
 if(start&&lionParameters!==undefined)throw Error('cannot change lion parameters on resume')
 let s=validateDawnState(land,start??initializeDawn(land,{seed,seedScale,arm,lionParameters}));if(s.quarter%4)throw Error('annual resume boundary required')
 const annual=[],frames=[],totals={births:Array(5).fill(0),deaths:Array(5).fill(0),predated:Array(5).fill(0),moves:Array(5).fill(0),moveDeaths:Array(5).fill(0),crossTile:Array(5).fill(0),recolonized:Array(5).fill(0),visits:0,carcassProduced:0,carcassConsumed:0,travelFoodCost:0}
 function record(){const year=s.quarter/4,rows=tileFrame(land,s),animals=G.map((g,j)=>sum(rows.map(r=>r[j])));annual.push({year,animals,occupied:G.map((g,j)=>rows.filter(r=>r[j]>0).length),plantsKg:sum(rows.map(r=>r[5]))});if(year%snapshotEvery===0)frames.push({year,rows});if(onYear)onYear(year)}
 record()
 for(let y=0;y<years;y++){
  for(let q=0;q<4;q++){const r=stepDawn(land,s,{lionDiagnostics:!!onLionQuarter});if(onLionQuarter)onLionQuarter(s,r);s=r.state;for(const k of Object.keys(totals)){if(Array.isArray(totals[k]))for(let j=0;j<5;j++)totals[k][j]+=r.evidence[k][j];else totals[k]+=r.evidence[k]}}
  record()
 }
 const diag=ecologyWindow(annual.map(x=>({animals:obj(G.map(g=>g.id),x.animals)})),Math.min(100,annual.length))
 return {state:s,annual,frames,totals,last100:diag}
}
export function validateDawnState(land,s){
 count(s.quarter,'quarter');count(s.seed,'seed')
 if(s.lionParameters!==undefined)resolveLionParameters(s.lionParameters)
 if(!arms[s.arm]||![s.plants,s.animals,s.pressure].every(x=>Array.isArray(x)&&x.length===land.patches.length))throw Error('invalid dawn state shape')
 for(const [i,p] of land.patches.entries()){
  if(s.plants[i].length!==3||s.animals[i].length!==5||!Number.isFinite(s.pressure[i])||s.pressure[i]<0||s.pressure[i]>1)throw Error('invalid patch state')
  for(const [j,x] of s.plants[i].entries())if(!Number.isFinite(x)||x<0||x>p.capacityArray[j])throw Error('invalid plant stock')
  for(const n of s.animals[i])count(n,'animal')
 }
 return s
}
export function createDawnGenesis(land,nature,{tileId='hex:26433',population=100,scenario='v1'}={}){
 validateDawnState(land,nature)
 count(population,'founder population')
 if(scenario==='v2'){
  const approved=resolveLionParameters({death:.015})
  if(!nature.lionParameters||Object.keys(approved).some(k=>nature.lionParameters[k]!==approved[k])||nature.seed!==42)throw Error('v2 genesis requires approved lion parameters and seed 42')
 }else if(scenario!=='v1'||nature.lionParameters!==undefined)throw Error('experimental lion parameters cannot seed canonical genesis')
 if(population<1||nature.quarter!==1200||nature.arm!=='D')throw Error('genesis requires 300-year state and positive population')
 const t=land.tiles.find(t=>t.id===tileId),i=t?.indices.find(i=>land.patches[i].kind==='river-bank'&&land.patches[i].water>=.5)
 // Explicit approved Nile sample tile, not all tiles with an arbitrary river.
 if(tileId!=='hex:26433'||i===undefined)throw Error('founders must begin in supported Nile valley patch')
 if(!nature.animals[i].some(n=>n>0))throw Error('no viable local animal population')
 return {schema:'civitas-dawn-genesis-v1',calendar:{year:0,naturalSpinupYears:300},nature,humans:[{id:'tribe:nile-001',tileId,patchId:land.patches[i].id,population,foodStockKg:0}],status:'provisional initial cohort only; hunting, water consumption, economy and demography not advanced'}
}
