// Read-only geographic observation. A sample is defined once at year zero;
// reference regions survive political partitions; no demographic rules are changed.
export const POPULATION_ANCHORS=Object.freeze([
 Object.freeze({label:'Japan',lat:35,lon:135}),
 Object.freeze({label:'France',lat:48,lon:2}),
 Object.freeze({label:'Nile',lat:30,lon:31}),
 Object.freeze({label:'Sahara',lat:25,lon:10})
])
function distance(a,b){const rad=Math.PI/180,p=a.lat*rad,q=b.lat*rad,d=(b.lon-a.lon)*rad;return Math.acos(Math.max(-1,Math.min(1,Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(d))))*6371}
export function selectPopulationRegions(world,anchors=POPULATION_ANCHORS){
 const groups=new Map(),key=t=>t.referenceRegionId??t.regionId
 for(const t of world.tiles){const k=key(t);if(k==null||!Number.isFinite(t.lat)||!Number.isFinite(t.lon))throw new RangeError('invalid population sample geography');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t.id)}
 const used=new Set()
 return anchors.map(a=>{
  let tile,best=Infinity
  for(const t of world.tiles){if(used.has(key(t)))continue;const d=distance(a,t);if(d<best||d===best&&t.id<tile?.id){tile=t;best=d}}
  if(!tile)throw new RangeError('insufficient distinct population sample regions')
  const referenceRegionId=key(tile);used.add(referenceRegionId)
  return {label:a.label,referenceRegionId,nearestTileId:tile.id,lat:tile.lat,lon:tile.lon,distanceKm:Math.round(best),tileIds:[...groups.get(referenceRegionId)].sort()}
 })
}
export function observePopulationRegions(state,samples){
 const {world,ledgerCheckpoint}=state,ledger=ledgerCheckpoint.state,byTile=new Map()
 const rows=samples.map(s=>{
  const {tileIds,...metadata}=s
  const row={...metadata,tiles:tileIds.length,population:0,ages:[0,0,0,0],births:0,deaths:0,incoming:0,outgoing:0,foodStock:0,harvest:0,consumed:0,discarded:0,cultivatedKm2:null,naturalDeaths:null,shortageDeaths:null,warDeaths:null,waterDemand:null,waterAvailable:null,irrigationWater:null,riverContactTiles:null,foodDemand:null,foodUnmet:null,foodImports:null,foodExports:null,settlements:0,settlementPopulation:0}
  for(const id of tileIds){if(byTile.has(id)||!ledger.population.has(id)||!ledger.food.has(id))throw new RangeError('invalid sample tile');byTile.set(id,row);row.population+=ledger.population.get(id);row.foodStock+=ledger.food.get(id)}
  return row
 })
 for(const t of world.tiles){const r=byTile.get(t.id);if(!r)continue;if(Number.isFinite(t.environment?.cultivatedKm2))r.cultivatedKm2=(r.cultivatedKm2??0)+t.environment.cultivatedKm2
  const food=t.annualFoodEvidence;if(food?.year===world.year){r.foodUnmet=(r.foodUnmet??0)+food.unmet;r.foodImports=(r.foodImports??0)+food.imports;r.foodExports=(r.foodExports??0)+food.exports}
  const e=t.annualVitalEvidence;if(e){for(const k of ['naturalDeaths','shortageDeaths','warDeaths','waterDemand','waterAvailable','irrigationWater','foodDemand'])r[k]=(r[k]??0)+e[k];r.riverContactTiles=(r.riverContactTiles??0)+Number(e.riverContacts>0)}
 }
 for(const c of world.entities.settlements??[]){const r=byTile.get(c.tileId);if(r&&!['ended','abandoned','destroyed'].includes(c.status)){r.settlements++;r.settlementPopulation+=c.population??0}}
 for(const g of world.entities.populationGroups){const r=byTile.get(g.tileId);if(!r)continue;if(!Array.isArray(g.cohorts))throw new RangeError('missing age cohorts');for(let i=0;i<g.cohorts.length;i++)r.ages[i<15?0:i<45?1:i<75?2:3]+=g.cohorts[i]}
 if(world.year>0){
  const entry=ledgerCheckpoint.journal.at(-1);if(!entry)throw new RangeError('missing annual population journal')
  for(const [kind,from,to,amount] of JSON.parse(entry[1])){
   const a=byTile.get(from)
   if(kind==='movePopulation'){const b=byTile.get(to);if(a!==b){if(a)a.outgoing+=amount;if(b)b.incoming+=amount}}
   else if(a){if(kind==='recordBirths')a.births+=to;else if(kind==='recordDeaths')a.deaths+=to;else if(kind==='recordHarvest')a.harvest+=to;else if(kind==='consumeFood')a.consumed+=to;else if(kind==='discardFood')a.discarded+=to}
  }
 }
 for(const r of rows){if(r.ages.reduce((a,b)=>a+b,0)!==r.population)throw new RangeError('sample population/cohort mismatch');if(r.naturalDeaths!==null&&r.naturalDeaths+r.shortageDeaths+r.warDeaths!==r.deaths)throw new RangeError('sample cause/ledger death mismatch');r.foodStockYears=r.population?Math.round(r.foodStock/(r.population*state.scenario.settings.dailyEnergy*360)*100)/100:null}
 return {year:world.year,regions:rows}
}
