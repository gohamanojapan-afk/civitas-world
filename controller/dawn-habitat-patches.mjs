// DC004b/c: non-georeferenced sub-tile habitat pools. Reuse DC001–004
// geography-derived forage footprint and ecology kernel; no movement yet.
import {simulateEcology,ecologyWindow,guilds} from './dawn-ecology.mjs'
import {count,fraction,nonnegative} from '../engine/src/models/numeric.mjs'
const pools=['grass','browse','forbs']
const clamp=n=>Math.max(0,Math.min(1,n))
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const dictionary=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]))

export function deriveHabitatPatches(h,{hypotheticalOasisFraction=0}={}){
 const area=nonnegative(h.areaKm2,'tile land area')
 fraction(hypotheticalOasisFraction,'hypothetical oasis fraction')
 // Preserve the old forage footprint where it fits. Partition the corridor
 // from it, not in addition to it. If overlap would exceed land, scale the
 // remaining dry footprint proportionately. Forbs overlap grass, not land.
 const corridor=area*fraction(h.corridorFraction,'corridor fraction')
 const dryGrass=Math.max(0,h.grassAreaKm2-.65*corridor)
 const dryBrowse=Math.max(0,h.browseAreaKm2-.35*corridor)
 const dryScale=dryGrass+dryBrowse>0?Math.min(1,(area-corridor)/(dryGrass+dryBrowse)):0
 const grass=dryGrass*dryScale,browse=dryBrowse*dryScale
 const residual=Math.max(0,area-corridor-grass-browse)
 const oasis=area*hypotheticalOasisFraction
 if(oasis>residual+1e-9)throw RangeError('hypothetical oasis exceeds residual area')
 const patches=[]
 function add(kind,patchArea,grassAreaKm2,browseAreaKm2,waterBonus,moistureBonus,provenance){
  if(patchArea<=0)return
  const water=clamp(h.rainMm/240+waterBonus)
  const moisture=h.quarterlyRain.map(n=>n+moistureBonus),total=sum(moisture,x=>x)
  const regeneration=moisture.map(n=>total?Math.min(.55,.10+.9*n/total):0)
  const capacity={grass:grassAreaKm2*30000*water*h.thermal,browse:browseAreaKm2*20000*water*h.thermal,forbs:grassAreaKm2*10000*water*h.thermal}
  patches.push({...h,id:h.id+'/'+kind,tileId:h.id,kind,provenance,areaKm2:patchArea,grassAreaKm2,browseAreaKm2,water,capacity,regeneration,river:kind==='river-bank',lake:kind==='lake-margin',corridorFraction:kind==='river-bank'||kind==='lake-margin'?1:0})
 }
 if(corridor>0)add(h.river?'river-bank':'lake-margin',corridor,.65*corridor,.35*corridor,h.river ? .65 : .2,h.river?25:8,'hydrography present; extent assumed from v1')
 add('rain-fed',grass+browse,grass,browse,0,0,'modern cover and rainfall proxy from v1, no river subsidy')
 // This optional counterfactual never silently creates an actual mapped oasis.
 add('hypothetical-oasis',oasis,.65*oasis,.35*oasis,.85,25,'explicit sensitivity assumption, not observed')
 add('inactive-residual',Math.max(0,residual-oasis),0,0,0,0,'no modeled forage; may include excluded modern cropland or other unclassified land')
 return patches
}

export function simulateHabitatPatches(h,options={}){
 const {years=300,seed=42,seedScale=1,hypotheticalOasisFraction=0}=options
 count(years,'years');if(!years||years>10000)throw RangeError('ecology run duration')
 nonnegative(seedScale,'seed scale')
 const patches=deriveHabitatPatches(h,{hypotheticalOasisFraction})
 const runs=patches.map(p=>({habitat:p,...simulateEcology(p,{years,seed,seedScale})}))
 // A zero-land tile is valid and has an all-zero history.
 const history=Array.from({length:years+1},(_,year)=>({
  year,quarter:year*4,
  plants:dictionary(pools,k=>sum(runs,r=>r.history[year].plants[k])),
  animals:dictionary(guilds.map(g=>g.id),k=>sum(runs,r=>r.history[year].animals[k]))
 }))
 const totals=dictionary(guilds.map(g=>g.id),k=>dictionary(['births','naturalDeaths','stressDeaths','predated'],n=>sum(runs,r=>r.totals[k][n])))
 return {history,final:history.at(-1),totals,last100:ecologyWindow(history,Math.min(100,history.length)),runs}
}
