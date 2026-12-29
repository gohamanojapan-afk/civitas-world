// Abstract fictional game annual boundary; no combat, recruitment policy or routing.
import {WarPopulationLedger} from '../../engine/src/models/independent-war-population.mjs'
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const id=x=>typeof x==='string'&&x.length>0
const sorted=xs=>[...xs].sort()

// The live population ledger is authoritative; prior reservations are identity locks,
// not an additional debit of people already transferred to deployed groups.
export class WarYearBoundary {
  #population; #year; #campaigns=new Map(); #locks=new Map()
  constructor({population,priority,campaigns,endingYear,dayInYear}){
    check(population instanceof WarPopulationLedger,'population ledger required')
    check(dayInYear===365&&Number.isSafeInteger(endingYear)&&endingYear>=0&&Number.isSafeInteger(endingYear+1)&&
      population.year===endingYear&&priority.year===endingYear,'wrong or repeated year boundary')
    const before=population.snapshot()
    const active=new Map()
    for(const w of priority.wars){
      if(w.active){check(id(w.warId)&&!active.has(w.warId),'duplicate active war');active.set(w.warId,w)}
    }
    const settlements=new Set(before.settlements.map(s=>s.id))
    for(const c of priority.capacities){
      if(c.warId===null)continue
      check(settlements.has(c.tile)&&active.has(c.warId)&&!this.#locks.has(c.tile)&&
        active.get(c.warId).tiles.includes(c.tile),'invalid carryover reservation')
      this.#locks.set(c.tile,c.warId)
    }
    for(const w of active.values()){
      check(w.tiles.every(tile=>this.#locks.get(tile)===w.warId),'missing reservation')
    }
    const groups=new Map(before.groups.filter(g=>g.state!=='returned').map(g=>[g.id,g]))
    const assigned=new Set()
    for(const c of campaigns){
      check(active.has(c.warId)&&!this.#campaigns.has(c.warId)&&
        ['continuing','returning'].includes(c.status)&&Array.isArray(c.groupIds),'invalid campaign')
      for(const gid of c.groupIds){
        const g=groups.get(gid)
        check(g&&!assigned.has(gid)&&this.#locks.get(g.origin)===c.warId,'invalid group assignment')
        assigned.add(gid)
      }
      this.#campaigns.set(c.warId,structuredClone(c))
    }
    check(this.#campaigns.size===active.size&&assigned.size===groups.size,'incomplete campaign or roster')
    // All input checks precede the only year mutation.
    this.#population=population
    this.#year=population.nextYear()
  }
  #current(){check(this.#population.year===this.#year,'stale boundary')}
  get year(){return this.#year}
  reservationOwner(origin){return this.#locks.get(origin)??null}
  mayReserve(origin,warId){
    this.#current()
    this.#population.productionPopulation(origin)
    check(id(warId),'invalid war id')
    return !this.#locks.has(origin)||this.#locks.get(origin)===warId
  }
  // External, already-confirmed amount and SM. No new formula or merge.
  addGroup({warId,id:groupId,origin,population,sm}){
    this.#current()
    const c=this.#campaigns.get(warId)
    check(c?.status==='continuing','war not continuing')
    check(this.mayReserve(origin,warId),'origin reserved by another war')
    const group=this.#population.mobilize({id:groupId,origin,population,sm})
    if(group){
      this.#locks.set(origin,warId)
      c.groupIds.push(group.id)
    }
    return group
  }
  snapshot(){
    this.#current()
    return {year:this.#year,dayInYear:1,
      skipTribute:sorted([...this.#campaigns.values()].filter(c=>c.status==='continuing').map(c=>c.warId)),
      campaigns:structuredClone([...this.#campaigns.values()]),
      locks:sorted(this.#locks.keys()).map(origin=>({origin,warId:this.#locks.get(origin)})),
      population:this.#population.snapshot()}
  }
}
