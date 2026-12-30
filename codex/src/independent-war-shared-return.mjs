// Independent fictional game integration; no separate group roster, lock or population.
import {WarReservationLedger} from './independent-war-reservation.mjs'
import {WarReservationYear} from './independent-war-reservation-year.mjs'
import {beginWarPause} from './independent-war-pause.mjs'
import {WarTerritoryLedger} from './independent-war-territory.mjs'
import {planReturn} from './independent-war-return-sync.mjs'
import {evaluateRealignment} from './independent-war-affiliation.mjs'
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const id=x=>typeof x==='string'&&x.length>0
const cmp=(a,b)=>a<b?-1:a>b?1:0
const sequence=(a,b)=>a.arrivalDay-b.arrivalDay||cmp(a.id,b.id)

export class WarSharedReturn {
  #population; #reservations; #annual; #clock
  #campaigns=new Map(); #pending=new Map(); #events=new Set(); #pauses=new Map()
  constructor({population,reservations,annual,day}){
    check(reservations instanceof WarReservationLedger&&annual instanceof WarReservationYear&&
      reservations.usesPopulation(population)&&annual.usesLedgers(population,reservations),'different live ledgers')
    const state=annual.snapshot()
    // T2 only supports a fresh connection; no mid-year restoration.
    check(state.population.groups.length===0&&state.bindings.length===0&&state.known.length===0&&
      state.started.length===0&&day===state.year*365&&Number.isSafeInteger(day),'fresh annual connection required')
    this.#population=population;this.#reservations=reservations;this.#annual=annual;this.#clock=day
  }
  #live(){
    const state=this.#annual.snapshot()
    check(Math.floor(this.#clock/365)===state.year,'unsynchronized year')
    const groups=new Map(state.population.groups.map(g=>[g.id,g]))
    const bindings=new Map(state.bindings.map(b=>[b.groupId,b.warId]))
    check(groups.size===state.population.groups.length&&bindings.size===groups.size&&bindings.size===state.bindings.length,
      'incomplete group bindings')
    check(state.known.length===this.#campaigns.size&&state.known.every(w=>this.#campaigns.has(w)),'unsynchronized campaign registry')
    for(const [gid,wid] of bindings){
      const g=groups.get(gid),c=this.#campaigns.get(wid)
      check(g&&c,'unknown group or campaign')
      if(c.status==='ready-for-postwar')check(g.state==='returned','finished campaign has active group')
      if(c.status==='returning'&&g.state!=='returned')check(g.state==='returning'&&this.#pending.get(gid)?.warId===wid,'missing return event')
    }
    for(const p of this.#pending.values())check(bindings.get(p.id)===p.warId&&groups.get(p.id)?.state==='returning'&&
      this.#campaigns.get(p.warId)?.status==='returning','unsynchronized return event')
    return {state,groups,bindings}
  }
  #ids(live,warId){return [...live.bindings].filter(([,w])=>w===warId).map(([g])=>g)}
  #campaign(warId){const c=this.#campaigns.get(warId);check(c,'unknown campaign');return c}
  #due(day){return [...this.#pending.values()].filter(p=>p.arrivalDay<=day).sort(sequence)}
  #idle(){check(!this.#due(this.#clock).length,'process due returns first');return this.#live()}
  #validateReturns(live,due,requireReturning=true){
    const totals=new Map(live.state.population.settlements.map(s=>[s.id,s.civilian]))
    for(const p of due){
      const g=live.groups.get(p.id)
      check(g&&live.bindings.get(p.id)===p.warId&&g.origin===p.origin&&
        (requireReturning?g.state==='returning':g.state!=='returned'),'invalid return event')
      const next=totals.get(p.origin)+g.remaining
      check(Number.isFinite(next)&&next>=0,'invalid return population')
      totals.set(p.origin,next)
    }
  }
  #complete(live,due){
    for(const p of due){
      this.#reservations.returnHome({warId:p.warId,groupId:p.id})
      this.#pending.delete(p.id);live.groups.get(p.id).state='returned'
    }
    for(const c of this.#campaigns.values()){
      if(c.status==='returning'&&this.#ids(live,c.warId).every(gid=>live.groups.get(gid).state==='returned'))
        c.status='ready-for-postwar'
    }
  }
  finishActor(actor){this.#idle();this.#annual.finishActor(actor)}
  recordStart(input){
    this.#idle();const decision=structuredClone(input)
    check(id(decision.warId)&&!this.#campaigns.has(decision.warId),'duplicate campaign')
    this.#annual.recordStart(decision)
    this.#campaigns.set(decision.warId,{warId:decision.warId,status:'continuing',eventId:null})
  }
  // Only externally confirmed additional group at an annual boundary for continuing campaign.
  addGroup(input){
    const live=this.#idle(),args=structuredClone(input),c=this.#campaign(args.warId)
    check(c.status==='continuing'&&live.state.year>0&&this.#clock===365*live.state.year&&
      this.#ids(live,args.warId).some(gid=>live.groups.get(gid).departureYear<live.state.year),'not continuing across boundary')
    const pause=this.#pauses.get(args.warId)
    if(pause)new WarTerritoryLedger(pause.model.snapshot(this.#clock).ownership).owner(args.origin)
    const group=this.#reservations.mobilize(args)
    if(pause&&group)pause.added.set(group.id,this.#clock)
    return group
  }
  // Reuse the immutable pause kernel, not the old independent annual controller.
  beginPause(input){
    const live=this.#idle(),{warId,eventId,day,battle,positions,territory,adjacency}=structuredClone(input)
    const c=this.#campaign(warId)
    check(c.status==='continuing'&&!this.#pauses.has(warId)&&day===this.#clock&&battle.day===day&&
      id(eventId)&&!this.#events.has(eventId)&&battle.id===eventId,'invalid pause event')
    const ids=this.#ids(live,warId).filter(gid=>live.groups.get(gid).state!=='returned')
    check(positions.length===ids.length&&new Set(positions.map(p=>p.id)).size===ids.length&&
      positions.every(p=>ids.includes(p.id)),'incomplete pause roster')
    const model=beginWarPause({territory:new WarTerritoryLedger(territory),population:this.#population,battle,positions,adjacency})
    this.#pauses.set(warId,{model,added:new Map()});this.#events.add(eventId)
    return this.snapshot()
  }
  #pauseView(warId,pause,live){
    const view=pause.model.snapshot(this.#clock)
    const groups=this.#ids(live,warId).map(id=>live.groups.get(id)).filter(g=>g.state!=='returned')
    const positions=[...view.positions,...groups.filter(g=>pause.added.has(g.id)).map(g=>({
      id:g.id,motion:'stationary',tile:g.origin,nextTile:g.origin,atCenter:true,
      held:this.#clock<view.endDay,centerDay:pause.added.get(g.id),normalized:false
    }))].filter(p=>groups.some(g=>g.id===p.id))
    check(positions.length===groups.length&&positions.every(p=>{
      const g=live.groups.get(p.id)
      return p.motion==='stationary'||(p.motion==='returning')===(g.state==='returning')
    }),'unsynchronized pause roster or motion')
    return {...view,warId,population:live.state.population,positions}
  }
  #checkPauseTime(day){
    for(const pause of this.#pauses.values())
      check(day<=pause.model.snapshot(this.#clock).endDay,'evaluate pause before advancing')
  }
  finishPause(warId){
    const live=this.#idle(),pause=this.#pauses.get(warId)
    check(pause,'unknown pause')
    const view=this.#pauseView(warId,pause,live)
    check(view.phase==='evaluation-ready','pause not ready')
    this.#pauses.delete(warId)
    return view
  }
  beginEnd(input){
    const live=this.#idle()
    const {warId,eventId,day,decision,positions,routes,edges}=structuredClone(input)
    const c=this.#campaign(warId)
    check(c.status==='continuing'&&!this.#pauses.has(warId)&&day===this.#clock&&id(eventId)&&!this.#events.has(eventId)&&decision?.ended===true,'invalid end event')
    const ids=this.#ids(live,warId).filter(gid=>live.groups.get(gid).state!=='returned')
    const planned=planReturn({warId,day,groups:live.groups,ids,positions,routes,edges})
    const due=planned.filter(p=>p.arrivalDay===day).sort(sequence)
    this.#validateReturns(live,due,false)
    this.#events.add(eventId);c.eventId=eventId;c.status='returning'
    for(const p of planned){
      if(live.groups.get(p.id).state!=='returning')this.#population.markReturning(p.id)
      this.#pending.set(p.id,p)
    }
    this.#complete(live,due)
    return this.snapshot()
  }
  advanceTo(day){
    const live=this.#live()
    check(Number.isFinite(day)&&day>=this.#clock&&Math.floor(day/365)===live.state.year,'invalid clock or year')
    this.#checkPauseTime(day)
    const due=this.#due(day)
    check(due.every(p=>Math.floor(p.arrivalDay/365)===live.state.year),'overdue previous year')
    this.#validateReturns(live,due);this.#complete(live,due);this.#clock=day
    return this.snapshot()
  }
  rollover(day){
    const live=this.#live()
    check(Number.isSafeInteger(day)&&day===(live.state.year+1)*365&&day>this.#clock,'invalid boundary')
    this.#checkPauseTime(day)
    const due=this.#due(day)
    check(due.every(p=>p.arrivalDay===day),'process pre-boundary arrivals first')
    this.#validateReturns(live,due)
    this.#annual.rollover({endingYear:live.state.year,dayInYear:365})
    this.#clock=day;this.#complete(live,due)
    return this.snapshot()
  }
  realign(warId,input){
    const live=this.#idle(),c=this.#campaign(warId)
    check(c.status==='ready-for-postwar','all campaign groups must return')
    return evaluateRealignment({...input,population:live.state.population,campaignGroupIds:this.#ids(live,warId)})
  }
  snapshot(){
    const live=this.#live()
    return {...live.state,day:this.#clock,campaigns:[...this.#campaigns.values()].map(c=>({...c,groupIds:this.#ids(live,c.warId)})),
      pending:structuredClone([...this.#pending.values()].sort(sequence)),events:[...this.#events].sort(),
      ...(this.#pauses.size?{pauses:[...this.#pauses].map(([warId,pause])=>this.#pauseView(warId,pause,live))}:{})}
  }
}
