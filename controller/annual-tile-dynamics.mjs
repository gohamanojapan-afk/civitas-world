import {configuredFrontierAfter} from '../engine/src/models/configured-frontier.mjs'
import {configuredScienceAdoption} from '../engine/src/models/configured-science.mjs'
import {fraction} from '../engine/src/models/numeric.mjs'
// Scoped, opt-in historical state fields on permanent tiles. The controller
// never initializes missing history or changes ownership/creates technologies.
// Opening governance and technology eligibility are evaluated by their owners.
export function applyAnnualTileDynamics(openingWorld,closingWorld,dynamics={}){
 if(!dynamics||typeof dynamics!=='object'||Array.isArray(dynamics)||Object.keys(dynamics).some(k=>!['frontiers','technologyAdoption'].includes(k)))throw new RangeError('invalid dynamics request')
 const {frontiers=[],technologyAdoption=[]}=dynamics
 if(!Array.isArray(frontiers)||!Array.isArray(technologyAdoption))throw new RangeError('invalid dynamics list')
 const before=new Map(openingWorld.tiles.map(t=>[t.id,t])),after=new Map(closingWorld.tiles.map(t=>[t.id,t]))
 const fSeen=new Set(),tSeen=new Set()
 const technologies=new Set((openingWorld.entities?.technologies??[]).map(t=>t.id))
 for(const r of frontiers){
  if(!before.has(r.id)||fSeen.has(r.id)||Object.keys(r).some(k=>!['id','governance','overrides'].includes(k)))throw new RangeError('invalid or duplicate frontier request')
  fSeen.add(r.id)
  const current=fraction(before.get(r.id).politicalFrontier,'opening frontier')
  after.get(r.id).politicalFrontier=configuredFrontierAfter({current,governance:r.governance,years:1},r.overrides??{})
 }
 for(const r of technologyAdoption){
  const key=JSON.stringify([r.id,r.technologyId])
  if(!before.has(r.id)||typeof r.technologyId!=='string'||!r.technologyId||!technologies.has(r.technologyId)||tSeen.has(key)||Object.keys(r).some(k=>!['id','technologyId','conditions','capacity','overrides'].includes(k)))throw new RangeError('invalid or duplicate technology request')
  tSeen.add(key)
  const a=before.get(r.id).technologyAdoption,b=after.get(r.id).technologyAdoption
  if(!a||!Object.hasOwn(a,r.technologyId))throw new RangeError('opening adoption not initialized')
  const current=fraction(a[r.technologyId],'opening adoption')
  b[r.technologyId]=configuredScienceAdoption({current,conditions:r.conditions,capacity:r.capacity,years:1},r.overrides??{}).adoption
 }
}
