// Independent fictional game postwar connection. Reuse existing travel and
// population functions; routing history, normal speed and diplomacy are inputs.
import {WarPopulationLedger} from '../../engine/src/models/independent-war-population.mjs'
import {routeDistanceKm,travelDays} from '../../engine/src/models/independent-war-journey.mjs'
import {WarPriorityLedger} from './independent-war-priority.mjs'
import {evaluateRealignment} from './independent-war-affiliation.mjs'

const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const id=x=>typeof x==='string'&&x.length>0
const cmp=(a,b)=>a<b?-1:a>b?1:0
export function planReturn({warId,day,groups,ids,positions,routes,edges}){
  const ps=new Map(positions.map(p=>[p.id,p]))
  const rs=new Map(routes.map(r=>[r.id,r]))
  check(ps.size===positions.length&&rs.size===routes.length&&ps.size===ids.length&&rs.size===ids.length&&
    ids.every(gid=>ps.has(gid)&&rs.has(gid)),'incomplete return positions or routes')
  const planned=[]
  for(const gid of ids){
    const g=groups.get(gid),p=ps.get(gid),r=rs.get(gid)
    check(p.atCenter===true&&Array.isArray(r.travelled)&&r.travelled[0]===g.origin&&
      r.travelled.at(-1)===p.tile,'invalid travelled route or position')
    const path=[...r.travelled].reverse()
    const distanceKm=routeDistanceKm(edges,path)
    const duration=travelDays(distanceKm,r.speedKmPerDay)
    const arrivalDay=day+duration
    check(Number.isFinite(arrivalDay)&&(duration===0||arrivalDay>day),'invalid arrival clock')
    planned.push({id:gid,warId,origin:g.origin,path,arrivalDay})
  }
  return planned
}
export class WarReturnSync {
  #population; #campaigns=new Map(); #locks=new Map(); #clock; #pending=new Map(); #events=new Set(); #legacy
  constructor({population,campaigns,locks,day,legacyPriority=null}){
    check(population instanceof WarPopulationLedger,'live population required')
    check(Number.isFinite(day)&&day>=0&&Math.floor(day/365)===population.year,'invalid start clock')
    check(legacyPriority===null||legacyPriority instanceof WarPriorityLedger,'invalid legacy priority')
    this.#population=population;this.#clock=day;this.#legacy=legacyPriority
    const live=population.snapshot()
    const origins=new Set(live.settlements.map(s=>s.id))
    for(const c of campaigns){
      check(id(c.warId)&&!this.#campaigns.has(c.warId)&&Array.isArray(c.groupIds)&&
        ['continuing','returning'].includes(c.status),'invalid campaign')
      // A returning campaign still needs a supplied remaining route; no instant credit.
      this.#campaigns.set(c.warId,{warId:c.warId,groupIds:[...c.groupIds],status:c.status,ended:false})
    }
    for(const l of locks){
      check(origins.has(l.origin)&&this.#campaigns.has(l.warId)&&!this.#locks.has(l.origin),'invalid lock')
      this.#locks.set(l.origin,l.warId)
    }
    this.#live()
  }
  #live(){
    const live=this.#population.snapshot()
    const groups=new Map(live.groups.map(g=>[g.id,g]))
    const seen=new Set()
    for(const c of this.#campaigns.values())for(const gid of c.groupIds){
      const g=groups.get(gid)
      check(g&&!seen.has(gid),'duplicate or unknown campaign group')
      seen.add(gid)
      check(g.state==='returned'||this.#locks.get(g.origin)===c.warId,'unlocked deployed origin')
    }
    check(live.groups.every(g=>g.state==='returned'||seen.has(g.id)),'incomplete live roster')
    for(const p of this.#pending.values())check(groups.get(p.id)?.state==='returning','return state changed externally')
    return groups
  }
  #campaign(warId){
    const c=this.#campaigns.get(warId)
    check(c,'unknown campaign')
    return c
  }
  #releaseIdle(c,groups){
    const busy=new Set(c.groupIds.map(id=>groups.get(id)).filter(g=>g.state!=='returned').map(g=>g.origin))
    for(const [origin,w] of this.#locks)if(w===c.warId&&!busy.has(origin))this.#locks.delete(origin)
    if(!busy.size){
      c.status='ready-for-postwar'
      if(this.#legacy?.snapshot().wars.some(w=>w.warId===c.warId&&w.active))this.#legacy.release(c.warId)
    }
  }
  // Consume explicitly confirmed terminal event and one complete set of return
  // routes. Each travelled prefix starts at origin and ends at current center.
  beginEnd({warId,eventId,day,decision,positions,routes,edges}){
    const c=this.#campaign(warId)
    check(day===this.#clock&&Math.floor(day/365)===this.#population.year&&
      id(eventId)&&!this.#events.has(eventId)&&!c.ended,'wrong or duplicate end event')
    check(decision?.ended===true,'confirmed terminal decision required')
    const groups=this.#live()
    const ids=c.groupIds.filter(gid=>groups.get(gid).state!=='returned')
    const planned=planReturn({warId,day,groups,ids,positions,routes,edges})
    // Validate every route before mutating any group.
    this.#events.add(eventId);c.ended=true;c.status='returning'
    for(const p of planned){
      if(groups.get(p.id).state!=='returning')this.#population.markReturning(p.id)
      this.#pending.set(p.id,p)
    }
    this.#releaseIdle(c,this.#live())
    return this.advanceTo(day)
  }
  advanceTo(day){
    check(Number.isFinite(day)&&day>=this.#clock&&Math.floor(day/365)===this.#population.year,'wrong return clock or year')
    const groups=this.#live()
    const due=[...this.#pending.values()].filter(p=>p.arrivalDay<=day)
      .sort((a,b)=>a.arrivalDay-b.arrivalDay||cmp(a.id,b.id))
    // The annual coordinator must process earlier arrivals before advancing year.
    check(due.every(p=>Math.floor(p.arrivalDay/365)===this.#population.year),'unprocessed arrival before annual boundary')
    for(const p of due){
      this.#population.returnHome(p.id)
      groups.get(p.id).state='returned'
      this.#pending.delete(p.id)
      this.#releaseIdle(this.#campaign(p.warId),groups)
    }
    this.#clock=day
    return this.snapshot()
  }
  reservationOwner(origin){
    this.#population.productionPopulation(origin)
    return this.#locks.get(origin)??null
  }
  mayReserve(origin,warId){
    this.#live()
    check(id(warId),'invalid war id')
    const owner=this.reservationOwner(origin)
    return owner===null||owner===warId&&this.#campaigns.get(warId)?.ended===false
  }
  // Carryover locks gate actual new-year priority reservations. The caller then
  // owns the new campaign/roster and must rebind before later return events.
  recordNewStart(priority,decision){
    this.#live()
    check(priority instanceof WarPriorityLedger&&priority.year===this.#population.year&&
      !this.#campaigns.has(decision.warId),'invalid new priority or war')
    check(decision.allocations.every(a=>this.reservationOwner(a.tile)===null),'origin still reserved')
    priority.recordStart(decision)
  }
  realign(warId,input){
    const c=this.#campaign(warId)
    check(c.status==='ready-for-postwar','all campaign groups must return')
    this.#live()
    return evaluateRealignment({...input,population:this.#population.snapshot(),campaignGroupIds:[...c.groupIds]})
  }
  snapshot(){
    this.#live()
    return {day:this.#clock,campaigns:structuredClone([...this.#campaigns.values()]),
      locks:[...this.#locks].sort(([a],[b])=>cmp(a,b)).map(([origin,warId])=>({origin,warId})),
      pending:structuredClone([...this.#pending.values()].sort((a,b)=>a.arrivalDay-b.arrivalDay||cmp(a.id,b.id))),
      population:this.#population.snapshot()}
  }
}
