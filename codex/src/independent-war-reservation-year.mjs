// Independent annual coordinator for the fictional simulation.
import {WarPriorityLedger} from './independent-war-priority.mjs'
import {WarTerritoryLedger} from './independent-war-territory.mjs'
import {WarReservationLedger} from './independent-war-reservation.mjs'
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const id=x=>typeof x==='string'&&x.length>0
export class WarReservationYear {
  #population; #reservations; #territory; #adjacency; #order; #cursor=0; #started=new Set(); #known=new Set(); #year
  constructor({population,reservations,territory,adjacency}){
    check(reservations instanceof WarReservationLedger,'reservation ledger required')
    check(reservations.usesPopulation(population),'population mismatch')
    this.#population=population;this.#reservations=reservations
    this.#territory=new WarTerritoryLedger(territory.snapshot());this.#adjacency=structuredClone(adjacency)
    this.#year=population.year;this.#order=this.#validator().order()
    for(const b of reservations.snapshot().bindings)this.#known.add(b.warId)
  }
  usesLedgers(population,reservations){return this.#population===population&&this.#reservations===reservations}
  #validator(){
    return new WarPriorityLedger({territory:this.#territory,population:this.#population,adjacency:this.#adjacency,
      capacities:this.#territory.snapshot().tiles.map(({id:tile})=>({tile,available:this.#population.productionPopulation(tile)}))})
  }
  #current(){check(this.#population.year===this.#year,'stale year')}
  get currentActor(){return this.#order[this.#cursor]??null}
  finishActor(actor){this.#current();check(actor===this.currentActor&&id(actor),'out of order');this.#cursor++}
  recordStart({warId,actor,target,allocations,groups}){
    this.#current()
    check(id(warId)&&!this.#known.has(warId)&&actor===this.currentActor,'invalid war or actor')
    check(!this.#territory.ancestors(actor).some(x=>this.#started.has(x)),'ancestor started this year')
    // Reuse old priority validation on a fresh read-only capacity snapshot.
    // Its transient reservations are discarded; annual history is separate.
    const validator=this.#validator()
    while(validator.currentActor!==actor)validator.finishActor(validator.currentActor)
    validator.recordStart({warId,actor,target,allocations})
    check(Array.isArray(groups)&&groups.length===allocations.length,'group allocation mismatch')
    const old=this.#reservations.snapshot(),ids=new Set(old.population.groups.map(g=>g.id)),origins=new Set()
    for(const group of groups){
      const a=allocations.find(a=>a.tile===group.origin)
      check(a&&a.population===group.population&&!origins.has(group.origin)&&id(group.id)&&!ids.has(group.id)&&
        Number.isFinite(group.sm)&&group.sm>0&&group.sm<=1&&group.population*group.sm>0&&
        this.#reservations.reservationOwner(group.origin)===null,'invalid or reserved group')
      ids.add(group.id);origins.add(group.origin)
    }
    for(const group of groups)this.#reservations.mobilize({warId,id:group.id,origin:group.origin,population:group.population,sm:group.sm})
    this.#known.add(warId);this.#started.add(actor)
  }
  rollover({endingYear,dayInYear}){
    this.#current();check(endingYear===this.#year&&dayInYear===365&&Number.isSafeInteger(endingYear+1),'invalid boundary')
    this.#reservations.snapshot()
    this.#year=this.#population.nextYear();this.#started.clear();this.#cursor=0
    return this.snapshot()
  }
  snapshot(){this.#current();return {year:this.#year,currentActor:this.currentActor,started:[...this.#started].sort(),known:[...this.#known].sort(),...this.#reservations.snapshot()}}
}
