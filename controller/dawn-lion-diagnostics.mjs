// DC008b: observation only. No population update or random draws here.
import {guilds} from './dawn-ecology.mjs'
const L=guilds.findIndex(g=>g.id==='lion-type')
const sum=xs=>xs.reduce((a,b)=>a+b,0)
export function lionOccupancy(land,state){
 const occupied=new Set(state.animals.flatMap((a,i)=>a[L]>0?[i]:[])), unseen=new Set(occupied)
 let components=0,largestComponent=0,isolatedPatches=0
 while(unseen.size){
  const start=unseen.values().next().value,stack=[start];unseen.delete(start)
  let size=0
  while(stack.length){
   const i=stack.pop();size++
   for(const j of land.patches[i].neighbors)if(unseen.has(j)){unseen.delete(j);stack.push(j)}
  }
  components++;largestComponent=Math.max(largestComponent,size);if(size===1)isolatedPatches++
 }
 const populations=[...occupied].map(i=>state.animals[i][L])
 return {population:sum(populations),occupiedPatches:occupied.size,singletonPatches:populations.filter(n=>n===1).length,components,largestComponent,isolatedPatches}
}
const keys=['exposure','naturalDeaths','stressDeaths','moveDeaths','births','moves','fedExposure','fitExposure','waterExposure','thermalExposure','rangeExposure','territoryExposure','potentialBirths','territoryBirthLoss','singletonBirthLoss','singletonSurvivorQuarters']
const blank=()=>Object.fromEntries(keys.map(k=>[k,0]))
export function createLionDiagnostics(land){
 let pending=blank(),total=blank(),initial=null,last=null,extinctionQuarter=null
 const annual=[]
 function observe(before,r){
  if(!r.lionRows)throw Error('lion diagnostics not enabled')
  if(initial===null)initial=lionOccupancy(land,before)
  const row=blank(),e=r.evidence
  row.moveDeaths=e.moveDeaths[L];row.moves=e.moves[L]
  for(const x of r.lionRows){
   row.exposure+=x.opening;row.naturalDeaths+=x.natural;row.stressDeaths+=x.stress;row.births+=x.born
   for(const [k,v] of [['fedExposure','fed'],['fitExposure','fit'],['waterExposure','waterFactor'],['thermalExposure','thermalFactor'],['rangeExposure','range'],['territoryExposure','tf']])row[k]+=x.opening*x[v]
   for(const k of ['potentialBirths','territoryBirthLoss','singletonBirthLoss'])row[k]+=x[k]
   row.singletonSurvivorQuarters+=Number(x.survivors===1)
  }
  if(row.naturalDeaths+row.stressDeaths!==e.deaths[L]||row.births!==e.births[L])throw Error('lion diagnostic mismatch')
  const end=lionOccupancy(land,r.state)
  const opening=sum(before.animals.map(a=>a[L]))
  if(opening+row.births-row.naturalDeaths-row.stressDeaths-row.moveDeaths!==end.population)throw Error('lion diagnostic imbalance')
  if(opening>0&&end.population===0&&extinctionQuarter===null)extinctionQuarter=r.state.quarter
  if(opening>0)last={...end,quarter:r.state.quarter,lastOccupiedBefore:opening}
  for(const k of keys){pending[k]+=row[k];total[k]+=row[k]}
  if(r.state.quarter%4===0){annual.push({year:r.state.quarter/4,...end,...pending});pending=blank()}
 }
 return {observe,finish:()=>({initial,annual,total,extinctionQuarter,last})}
}
