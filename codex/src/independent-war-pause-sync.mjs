// Independent fictional game interface: authoritative population, one pause clock.
// No new combat, recruitment, route or strength formula.
import {WarPopulationLedger} from '../../engine/src/models/independent-war-population.mjs'
import {WarTerritoryLedger} from './independent-war-territory.mjs'
import {beginWarPause} from './independent-war-pause.mjs'
import {WarYearBoundary} from './independent-war-year.mjs'

const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const unique=xs=>new Set(xs).size===xs.length

export class WarPauseSync {
  #population; #priority; #campaigns; #warId; #pause; #start; #end; #cutoff
  #year; #clock; #evaluated=false; #boundary=null; #newPositions=new Map(); #ownership
  constructor({territory,population,priority,campaigns,warId,battle,positions,adjacency}){
    check(population instanceof WarPopulationLedger,'live population required')
    this.#population=population
    this.#priority=structuredClone(priority)
    this.#campaigns=structuredClone(campaigns)
    this.#warId=warId
    this.#year=population.year
    this.#cutoff=(this.#year+1)*365
    check(Number.isSafeInteger(this.#cutoff)&&priority.year===this.#year&&
      battle.day>=this.#year*365&&battle.day<this.#cutoff,'invalid pause year')
    check(unique(campaigns.map(c=>c.warId)),'duplicate campaign')
    const active=priority.wars.filter(w=>w.active)
    check(active.length===campaigns.length&&campaigns.every(c=>active.some(w=>w.warId===c.warId)&&
      ['continuing','returning'].includes(c.status)&&Array.isArray(c.groupIds)),'incomplete active campaigns')
    const campaign=this.#campaign()
    check(campaign.status==='continuing','pause not in continuing campaign')
    const live=this.#live()
    const assigned=campaigns.flatMap(c=>c.groupIds)
    check(campaigns.every(c=>c.groupIds.every(gid=>{
      const g=live.groups.find(g=>g.id===gid)
      return g.state==='returned'||priority.capacities.some(r=>r.tile===g.origin&&r.warId===c.warId)
    })),'unreserved group origin')
    const roster=campaign.groupIds.filter(id=>live.groups.find(g=>g.id===id).state!=='returned')
    check(unique(positions.map(p=>p.id))&&positions.length===roster.length&&
      positions.every(p=>roster.includes(p.id))&&unique(assigned),'incomplete pause roster')
    this.#pause=beginWarPause({territory,population,battle,positions,adjacency})
    const initial=this.#pause.snapshot(battle.day)
    this.#ownership=new WarTerritoryLedger(initial.ownership)
    this.#start=initial.startDay; this.#end=initial.endDay; this.#clock=this.#start
  }
  #campaign(){
    const c=this.#campaigns.find(c=>c.warId===this.#warId)
    check(c,'unknown campaign')
    return c
  }
  #live(){
    check(this.#population.year===this.#year,'year changed outside connection')
    const p=this.#population.snapshot()
    const ids=this.#campaigns.flatMap(c=>c.groupIds)
    const known=new Set(p.groups.map(g=>g.id))
    check(unique(ids)&&ids.every(id=>known.has(id))&&
      p.groups.every(g=>g.state==='returned'||ids.includes(g.id)),'unsynchronized campaign roster')
    return p
  }
  #time(day){
    check(Number.isFinite(day)&&day>=this.#clock&&day<=this.#end,'invalid or historical pause time')
  }
  // Absolute day 365, 730, ... is the transition instant; post-boundary reads
  // require rollover first, including when the pause ends exactly there.
  rollover(day){
    this.#time(day)
    check(this.#boundary===null&&day===this.#cutoff,'wrong or repeated rollover')
    const live=this.#live()
    const activeIds=new Set(live.groups.filter(g=>g.state!=='returned').map(g=>g.id))
    const campaigns=this.#campaigns.map(c=>({...c,groupIds:c.groupIds.filter(id=>activeIds.has(id))}))
    this.#boundary=new WarYearBoundary({population:this.#population,priority:this.#priority,campaigns,
      endingYear:this.#year,dayInYear:365})
    this.#year=this.#boundary.year; this.#clock=day
    return this.#boundary.snapshot()
  }
  // During the remaining pause a newly registered group stays at its origin
  // center. Normal movement is a later event, never inferred by this adapter.
  addGroup(input){
    check(this.#boundary&&!this.#evaluated&&this.#clock===this.#cutoff&&input.warId===this.#warId,
      'addition only at rollover for paused campaign')
    this.#live()
    this.#ownership.owner(input.origin)
    const group=this.#boundary.addGroup(input)
    if(group){
      this.#campaign().groupIds.push(group.id)
      this.#newPositions.set(group.id,{id:group.id,motion:'stationary',tile:group.origin,
        nextTile:group.origin,atCenter:true,centerDay:this.#cutoff,normalized:false})
    }
    return group
  }
  snapshot(day){
    this.#time(day)
    check(day<this.#cutoff||this.#boundary,'rollover required before reading boundary')
    const live=this.#live()
    const original=this.#pause.snapshot(day)
    const membership=new Set(this.#campaign().groupIds)
    const groups=new Map(live.groups.filter(g=>membership.has(g.id)&&g.state!=='returned').map(g=>[g.id,g]))
    const positions=[...original.positions,...[...this.#newPositions.values()].map(p=>({...p,held:day<this.#end}))]
      .filter(p=>groups.has(p.id))
      .map(p=>{
        const g=groups.get(p.id)
        // A changed motion needs an explicitly synchronized route event (R2).
        check((p.motion!=='returning'||g.state==='returning')&&
          (g.state!=='returning'||p.motion!=='outbound'),'unsynchronized motion')
        return {...p}
      })
    check(positions.length===groups.size,'missing live group position')
    this.#clock=day
    if(day===this.#end)this.#evaluated=true
    return {...original,population:live,positions}
  }
  campaigns(){return structuredClone(this.#campaigns)}
  yearState(){return this.#boundary?.snapshot()??null}
}
