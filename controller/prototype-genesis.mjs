import {seededScenarioDraw as draw} from './seeded-draw.mjs'
import {initializePrototypeLineages} from './prototype-international.mjs'
// DS-02 (0458-user): geographically weighted probabilistic placement.
// Climate and surface are reference data, not observations of year zero.
// Rainfall, cultivated land potential and adjacent land/coast are simple
// provisional suitability proxies; weights are not approved coefficients.
export function selectGenesisTiles(geography,settings){
 const {earth,runtime}=geography,by=new Map(earth.tiles.map(t=>[t.id,t]))
 const candidates=[]
 for(const t of earth.tiles){
  const q=runtime.tile(t.id),land=q.surfaceFractions?.landFraction,temperature=q.climate?.annualTemperatureC,rain=q.climate?.annualPrecipitationMm
  if(!(land>.5)||!Number.isFinite(temperature)||!Number.isFinite(rain))continue
  const water=Math.min(1,Math.max(0,rain/1200)),fertility=land*Math.max(.05,1-Math.abs(temperature-20)/60)*settings.fertility
  const access=Math.min(1,t.neighbors.filter(id=>by.has(id)).length/6)+.25*(1-land)
  candidates.push({id:t.id,weight:.01+.45*water+.35*fertility+.20*access})
 }
 if(candidates.length<6)throw Error('insufficient eligible genesis geography')
 const available=[...candidates],origins=[]
 for(let i=0;i<6;i++){
  let remaining=draw(settings.seed,0,'original-civilization:'+i,'placement')*available.reduce((s,x)=>s+x.weight,0)
  let index=available.length-1
  for(let j=0;j<available.length;j++){remaining-=available[j].weight;if(remaining<0){index=j;break}}
  origins.push(available.splice(index,1)[0].id)
 }
 return {origins,candidates:candidates.map(x=>x.id)}
}
// 0458-user / 0460-user: original city, polity and lineage independent;
// ordinary indigenous communities have no pre-existing territorial state.
export function initializeGenesisCities(world,origins){
 if(!Array.isArray(origins)||origins.length!==6||new Set(origins).size!==6)throw Error('six distinct origins required')
 initializePrototypeLineages(world)
 const by=new Map(world.tiles.map(t=>[t.id,t]))
 world.entities.settlements=[];world.entities.nations=[];world.entities.governments=[];world.entities.authorities=[]
 for(const [i,c] of world.entities.civilizations.entries()){
  const t=by.get(origins[i]);if(!t||t.legalOwnerId!==null||t.effectiveControllerId!==null)throw Error('invalid genesis origin')
  const settlementId='original-city:'+i,stateId='original-state:'+i,governmentId='original-government:'+i,authorityId='original-authority:'+i
  c.originTileId=t.id;c.originalCityId=settlementId;c.authorityId=authorityId
  world.entities.settlements.push({id:settlementId,name:c.name,tileId:t.id,formedYear:0,civilizationId:c.id,permanentOrigin:true})
  world.entities.nations.push({id:stateId,name:c.name,tileIds:[t.id],governmentId,structure:'local-state',status:'active',foundingYear:0,originalCivilizationId:c.id})
  world.entities.governments.push({id:governmentId,stateId,formedYear:0,status:'active',regime:'unspecified'})
  world.entities.authorities.push({id:authorityId,civilizationId:c.id,seatSettlementId:settlementId,profile:[...c.authority],attributes:Array.from({length:8},(_,k)=>Math.floor(101*draw(world.seed,0,c.id,'attribute:'+k)))})
  t.legalOwnerId=stateId;t.effectiveControllerId=stateId;t.settlementIds=[...(t.settlementIds??[]),settlementId]
 }
 validateGenesisCities(world)
}
export function validateGenesisCities(world){
 const rows=world.entities?.civilizations??[]
 if(!rows.some(c=>c.originalCityId))return
 if(rows.length!==6||new Set(rows.map(c=>c.id)).size!==6||new Set(rows.map(c=>c.originTileId)).size!==6)throw Error('invalid original lineage identity')
 const cities=new Map((world.entities.settlements??[]).map(s=>[s.id,s])),tiles=new Map(world.tiles.map(t=>[t.id,t])),authorities=new Map((world.entities.authorities??[]).map(a=>[a.id,a]))
 for(const c of rows){const city=cities.get(c.originalCityId),a=authorities.get(c.authorityId)
  if(!city||city.civilizationId!==c.id||city.tileId!==c.originTileId||!tiles.get(city.tileId)?.settlementIds?.includes(city.id)||!a||a.civilizationId!==c.id||!cities.has(a.seatSettlementId)||!Array.isArray(a.attributes)||a.attributes.length!==8||a.attributes.some(x=>!Number.isFinite(x)||x<0||x>100))throw Error('invalid genesis reference')
  if(a.seatHistory!==undefined){let prior=c.originalCityId,year=-1;const decisions=new Set();if(!Array.isArray(a.seatHistory))throw Error('invalid authority seat history');for(const row of a.seatHistory){if(!Number.isSafeInteger(row.year)||row.year<=year||row.year>world.year||row.from!==prior||!cities.has(row.to)||row.from===row.to||!['relocate','return'].includes(row.kind)||typeof row.decisionId!=='string'||!row.decisionId||decisions.has(row.decisionId))throw Error('invalid authority seat history');prior=row.to;year=row.year;decisions.add(row.decisionId)}if(prior!==a.seatSettlementId)throw Error('authority seat history mismatch')}
 }
}
