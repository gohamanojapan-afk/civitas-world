// SM08 independent ideology identity; party affiliation does not create ideas.
import {evaluateIdeologyBirth} from '../codex/src/ideology-transition-laws.mjs'
import {selectRuntimeProposal} from '../codex/src/contract.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
import {seededScenarioDraw as draw} from './seeded-draw.mjs'
export function applyPrototypeIdeologies(w){
 const rows=w.entities.ideologies??=[],byTile=new Map(),residents=new Map(),community=new Set()
 for(const g of w.entities.populationGroups??[])residents.set(g.tileId,(residents.get(g.tileId)??0)+g.population)
 for(const i of w.entities.institutions??[])if(i.kind==='prototype-community')community.add(i.tileId)
 for(const r of rows){if(!byTile.has(r.originTileId))byTile.set(r.originTileId,[]);byTile.get(r.originTileId).push(r)}
 for(const tile of w.tiles){
  const p=tile.annualSocial;if(!p||!community.has(tile.id)||!(residents.get(tile.id)>0))continue
  const existing=byTile.get(tile.id)??[],id=JSON.stringify(['ideology',tile.id,w.year])
  // Provisional rate scale reuses the existing local religious birth rate,
  // decreasing with previous local ideas rather than imposing a fixed limit.
  const law=evaluateIdeologyBirth({candidateIdeologyId:id,thinkerRef:tile.id,knowledgeRef:tile.id,socialAssessmentRef:tile.id,coefficientRef:'prototype-ideology-v1',base:.03/(1+existing.length),K:p.social[2],C:p.social[0],G:1-p.prosperity,E:p.authority,D:.5,alpha:1,beta:1,a:1,b:1,c:1,conditions:[{id:'resident-community',met:true}]})
  if(!selectRuntimeProposal({candidates:[{kind:'idea',law,effect:'propose-ideology-birth'}],years:1,uniform:draw(w.seed,w.year,tile.id,'ideology-birth')}).selected)continue
  const profile=Array.from({length:12},(_,i)=>100*draw(w.seed,w.year,id,'ideology-axis:'+i))
  rows.push({id,originTileId:tile.id,formedYear:w.year,status:'active',profile})
  const regionIds=tile.regionId?[tile.regionId]:[]
  w.annualChronicle.push({...describeHistoricalEvent({eventId:JSON.stringify(['ideology-formed',id,w.year]),start:w.year,end:w.year,fields:['politics'],regionIds,affectedRegionIds:regionIds,subjectIds:[id,tile.id]}),kind:'ideology-formed',assessmentLawId:law.lawId,automaticPartyFormation:false})
 }
 if(rows.length)w.entities.ideologies=rows
 // A newly formed party may use a prior local ideology. No compulsory party
 // or support transfer. Existing parties and their historical ID stay intact.
 for(const p of w.entities.parties??[])if(p.formedYear===w.year&&p.ideologyId===undefined){
  const choices=(byTile.get(p.originTileId)??[]).filter(r=>r.status==='active'&&r.formedYear<w.year).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  if(choices.length)p.ideologyId=choices[Math.floor(draw(w.seed,w.year,p.id,'party-ideology')*choices.length)].id
 }
}
export function validatePrototypeIdeologies(w){
 const rows=w.entities?.ideologies??[],tiles=new Set(w.tiles.map(t=>t.id)),ids=new Set()
 for(const r of rows){
  if(typeof r.id!=='string'||!r.id||ids.has(r.id)||!tiles.has(r.originTileId)||!Number.isSafeInteger(r.formedYear)||r.formedYear<0||r.formedYear>w.year||!Array.isArray(r.profile)||r.profile.length!==12||r.profile.some(x=>!Number.isFinite(x)||x<0||x>100))throw RangeError('invalid ideology')
  ids.add(r.id)
 }
 for(const p of w.entities?.parties??[])if(p.ideologyId!==undefined&&!ids.has(p.ideologyId))throw RangeError('unknown party ideology')
}
