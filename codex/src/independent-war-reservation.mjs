// Independent reservation view over the existing population ledger.
import {WarPopulationLedger} from '../../engine/src/models/independent-war-population.mjs'
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const valid=x=>typeof x==='string'&&x.length>0
export class WarReservationLedger {
  #population; #wars=new Map()
  constructor({population,bindings=[]}){
    check(population instanceof WarPopulationLedger,'live population required')
    this.#population=population
    const groups=new Map(population.snapshot().groups.map(g=>[g.id,g]))
    for(const {groupId,warId} of bindings){
      check(groups.has(groupId)&&valid(warId)&&!this.#wars.has(groupId),'invalid binding')
      this.#wars.set(groupId,warId)
    }
    this.#view()
  }
  #view(){
    const population=this.#population.snapshot(),locks=new Map()
    for(const group of population.groups){
      if(group.state==='returned')continue
      const warId=this.#wars.get(group.id)
      check(valid(warId),'unbound active group')
      const owner=locks.get(group.origin)
      check(!owner||owner===warId,'conflicting origin reservation')
      locks.set(group.origin,warId)
    }
    return {population,locks}
  }
  usesPopulation(population){return this.#population===population}
  reservationOwner(origin){
    this.#population.productionPopulation(origin)
    return this.#view().locks.get(origin)??null
  }
  mobilize({warId,...input}){
    check(valid(warId),'invalid war id')
    const owner=this.reservationOwner(input.origin)
    check(owner===null||owner===warId,'origin already reserved')
    // Existing population validation/debit runs before recording the binding.
    const group=this.#population.mobilize(input)
    if(group)this.#wars.set(group.id,warId)
    return group
  }
  returnHome({warId,groupId}){
    const {population}=this.#view()
    const group=population.groups.find(g=>g.id===groupId)
    check(valid(warId)&&this.#wars.get(groupId)===warId&&group?.state==='returning','invalid return')
    return this.#population.returnHome(groupId)
  }
  snapshot(){
    const {population,locks}=this.#view()
    return {population,locks:[...locks].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([origin,warId])=>({origin,warId})),
      bindings:[...this.#wars].map(([groupId,warId])=>({groupId,warId}))}
  }
}
