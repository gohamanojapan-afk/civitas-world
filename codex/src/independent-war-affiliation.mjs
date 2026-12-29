// Independent state transition for abstract fictional game polities.
import {WarTerritoryLedger} from './independent-war-territory.mjs'
import {continuationWeight} from './independent-war-continuation.mjs'
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
const unique=(items,message)=>{const set=new Set(items);check(set.size===items.length,message);return set}
const sorted=items=>[...items].sort()
function context({ownership,occupied,actor,enemyRoot,target}){
  const ledger=new WarTerritoryLedger(ownership)
  const region=unique(occupied,'duplicate region tile')
  for(const id of region)ledger.owner(id)
  check(ledger.root(enemyRoot)===enemyRoot,'enemy must be root')
  check(ledger.root(actor)!==enemyRoot&&ledger.root(target)===enemyRoot,'stale or incompatible affiliation')
  return {ledger,region,target,actor,enemyRoot}
}
function result(ctx,status,ended=false,extra={}){
  return {status,ended,ownership:ctx.ledger.snapshot(),occupied:sorted(ctx.region),...extra}
}
function weighted({polity,expected,distance},required){
  check(polity===required&&Number.isFinite(expected)&&expected>=0,'invalid expected support')
  return expected*continuationWeight(distance)
}
// Expected support inputs are abstract values from the caller; do not recruit or move groups.
export function evaluateRealignment(input){
  const ctx=context(input)
  const {ledger,target,actor}=ctx
  const old=ledger.directOverlord(target)
  if(old===null||input.defeated!==true||input.negotiating!==true||input.lossesPosted!==true)
    return result(ctx,'ineligible')
  const groups=new Map(input.population.groups.map(g=>[g.id,g]))
  check(groups.size===input.population.groups.length,'duplicate population group')
  const ids=unique(input.campaignGroupIds,'duplicate campaign group')
  check(ids.size>0,'empty campaign roster')
  for(const id of ids)check(groups.has(id),'unknown campaign group')
  if([...ids].some(id=>groups.get(id).state!=='returned'))return result(ctx,'awaiting-return')
  const current=weighted(input.current,old),alternative=weighted(input.alternative,actor)
  const scores={current,alternative}
  if(alternative<=current)return result(ctx,'unchanged',false,{scores})
  ledger.setOverlord(target,actor)
  return result(ctx,'realigned',false,{scores})
}
// Consume one explicitly accepted game event; caller handles ordering and event provenance.
export function applyAcceptedAffiliation(input){
  const ctx=context(input)
  const {ledger,target,actor,enemyRoot,region}=ctx
  const {resolution,acceptedTile}=input
  check(resolution.status==='accepted'&&resolution.candidate===null,'acceptance required')
  const accepted=unique(resolution.accepted,'duplicate accepted tile')
  check(accepted.has(acceptedTile),'tile not accepted')
  for(const id of accepted)ledger.owner(id)
  const owner=ledger.owner(acceptedTile)
  check(owner===target||ledger.ancestors(owner).includes(target),'target not represented by accepted tile')
  check(!region.has(acceptedTile),'accepted tile already in region')
  const added=ledger.realmTiles(target).filter(id=>!region.has(id))
  ledger.setOverlord(target,actor)
  for(const id of added)region.add(id)
  return result(ctx,'affiliated',target===enemyRoot,{added:sorted(added)})
}
