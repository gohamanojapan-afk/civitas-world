// Read-only observer bridge. Simulation controller remains the only writer.
// Reference geography and saved historical state are never merged or saved
// into one another by the observer.
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {validateAnnualSocialProfiles} from './annual-social.mjs'
import {validatePrototypeRegions} from './prototype-international.mjs'
export function projectSavedWorld(state,earth){
 if(!state)return null
 if(state.scenario?.referenceSource!==earth.source)throw Error('固定地球参照が一致しません')
 const ledger=ConservationLedger.restore(state.ledgerCheckpoint).snapshot(),w=state.world
 if(w.year!==state.ledgerCheckpoint.journal.length)throw Error('年次台帳不一致')
 validateAnnualSocialProfiles(w);validatePrototypeRegions(w)
 const reference=new Set(earth.tiles.map(t=>t.id)),tiles=new Map(),nations=new Map((w.entities.nations??[]).map(n=>[n.id,n]))
 for(const t of w.tiles){
  if(!reference.has(t.id)||tiles.has(t.id)||!ledger.population.has(t.id))throw Error('固定タイル不一致')
  const n=nations.get(t.legalOwnerId)
  tiles.set(t.id,{id:t.id,lat:t.lat,lon:t.lon,regionId:t.regionId,population:ledger.population.get(t.id),food:ledger.food.get(t.id),ownerId:t.legalOwnerId,ownerName:n?.name??n?.id??null,prosperity:t.annualSocial?.prosperity??null,foodDisrupted:t.annualSocial?.foodDisrupted??null,settlementIds:[...(t.settlementIds??[])]})
 }
 return {year:w.year,seed:w.seed,tiles,entities:w.entities,chronicle:w.annualChronicle??[],population:[...ledger.population.values()].reduce((s,n)=>s+n,0),nationCount:[...nations.values()].filter(n=>n.status==='active').length}
}
export function readSavedWorld(){
 return new Promise((resolve,reject)=>{
  const q=indexedDB.open('civitas-integrated-prototype-v1',1)
  q.onupgradeneeded=()=>q.result.createObjectStore('world')
  q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('保存データを開けません'))
  q.onsuccess=()=>{const db=q.result;try{const tx=db.transaction('world','readonly'),req=tx.objectStore('world').get('current');let data
   req.onsuccess=()=>{data=req.result??null}
   tx.oncomplete=()=>{db.close();resolve(data)};tx.onabort=()=>{db.close();reject(tx.error??Error('読込失敗'))}
  }catch(e){db.close();reject(e)}}
 })
}
