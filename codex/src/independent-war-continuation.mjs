// Pure evaluation of fictional game tiles; does not modify ledgers or initiate events.
import fixed from '../../evaluation/independent-war-random/fixed-candidate.json' with {type:'json'}
import {WarTerritoryLedger} from './independent-war-territory.mjs'
const check=(ok,message)=>{if(!ok)throw new RangeError(message)}
const nonnegative=x=>Number.isFinite(x)&&x>=0
const unique=(items,message)=>{const s=new Set(items);check(s.size===items.length,message);return s}
const {p,d1,d0,tieTolerance}=fixed
export function continuationWeight(d){
  check(d===Infinity||nonnegative(d),'invalid game distance')
  return d<=d1?1:d>=d0?0:((d0-d)/(d0-d1))**p
}

// Explicit candidate plans are supplied by the game caller; no route, diplomacy,
// recruitment, or settlement production calculation is introduced here.
export function evaluateContinuation({pause,occupied,adjacency,plans,mainId,distance}){
  check(pause.phase==='evaluation-ready'&&pause.day===pause.endDay&&
    pause.endDay-pause.startDay===4,'four-day pause not complete')
  const territory=new WarTerritoryLedger(pause.ownership)
  const region=unique(occupied,'duplicate region tile')
  for(const tile of region)territory.owner(tile)
  check(pause.occupied.every(t=>region.has(t)),'missing occupied tile')
  const frontier=new Set()
  for(const [a,b] of adjacency){
    territory.owner(a);territory.owner(b);check(a!==b,'self edge')
    if(region.has(a)&&!region.has(b))frontier.add(b)
    if(region.has(b)&&!region.has(a))frontier.add(a)
  }
  const groups=new Map(pause.population.groups.map(g=>[g.id,g]))
  const positions=new Map(pause.positions.map(g=>[g.id,g]))
  const settlements=new Map(pause.population.settlements.map(s=>[s.id,s]))
  check(groups.size===pause.population.groups.length&&positions.size===pause.positions.length&&
    settlements.size===pause.population.settlements.length,'duplicate snapshot ids')
  const active=id=>{
    const g=groups.get(id),pos=positions.get(id)
    check(g&&g.state==='deployed'&&pos?.atCenter&&pos.motion!=='returning'&&
      nonnegative(g.remaining)&&g.remaining<=g.initial&&g.sm>0&&g.sm<=1,'invalid active group')
    territory.owner(pos.tile)
    return {g,pos}
  }
  const main=active(mainId)
  const dist=(a,b)=>{
    const d=distance(a,b)
    check((d===Infinity||nonnegative(d))&&(a!==b||d===0),'invalid supplied distance')
    return d
  }
  const roles=new Map()
  const score=(ids,tile,side)=>{
    let total=0
    for(const id of unique(ids,'duplicate group in candidate')){
      check(!roles.has(id)||roles.get(id)===side,'group assigned to both sides')
      roles.set(id,side)
      const {g,pos}=active(id)
      total+=g.remaining*g.sm*continuationWeight(dist(pos.tile,tile))
    }
    check(nonnegative(total),'score overflow')
    return total
  }
  unique(plans.map(x=>x.tile),'duplicate candidate plan')
  const candidates=[]
  for(const {tile,attackIds,defenseIds,localDefense} of plans){
    check(frontier.has(tile)&&settlements.has(tile),'candidate not frontier settlement')
    check(attackIds.includes(mainId),'main group omitted')
    check(nonnegative(localDefense)&&localDefense<=settlements.get(tile).civilian,'invalid civilian-only score')
    const attack=score(attackIds,tile,'attack'),defense=localDefense+score(defenseIds,tile,'defense')
    check(nonnegative(defense),'score overflow')
    const gap=attack-defense,mainDistance=dist(main.pos.tile,tile)
    candidates.push({tile,attack,defense,gap,mainDistance})
  }
  candidates.sort((a,b)=>a.tile<b.tile?-1:a.tile>b.tile?1:0)
  const max=candidates.reduce((m,x)=>Math.max(m,x.gap),-Infinity)
  const demands=candidates.filter(x=>x.gap>tieTolerance&&max-x.gap<=tieTolerance).map(x=>x.tile)
  return {status:demands.length?'requirements-pending':'no-favorable-candidate',candidates,demands}
}

// Responses are external. Return a proposal only, without changing state.
export function resolveContinuation(evaluation,responses,random){
  const {demands,candidates}=evaluation
  const received=new Map(responses.map(x=>[x.tile,x.accepted]))
  check(received.size===responses.length&&received.size===demands.length&&
    demands.every(t=>typeof received.get(t)==='boolean'),'exactly one response per demand required')
  if(!demands.length)return {status:'ceasefire-option',accepted:[],candidate:null}
  const accepted=demands.filter(t=>received.get(t))
  if(accepted.length)return {status:'accepted',accepted,candidate:null}
  const eligible=candidates.filter(x=>demands.includes(x.tile))
  const nearest=eligible.reduce((m,x)=>Math.min(m,x.mainDistance),Infinity)
  const tied=eligible.filter(x=>x.mainDistance===nearest)
  let index=0
  if(tied.length>1){
    check(typeof random==='function','explicit random source required')
    const draw=random()
    check(Number.isFinite(draw)&&draw>=0&&draw<1,'invalid random draw')
    index=Math.floor(draw*tied.length)
  }
  return {status:'candidate-proposed',accepted:[],candidate:tied[index].tile}
}
