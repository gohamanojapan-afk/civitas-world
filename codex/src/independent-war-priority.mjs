// Standalone fictional game annual scheduling/reservation ledger; no combat or diplomacy decision.
import {WarTerritoryLedger} from './independent-war-territory.mjs'

const check = (ok, message) => { if (!ok) throw new RangeError(message) }
const id = value => typeof value === 'string' && value.length > 0
const amount = value => Number.isFinite(value) && value >= 0
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0

export class WarPriorityLedger {
  #territory
  #year
  #order
  #cursor = 0
  #candidates = new Map()
  #capacity = new Map()
  #reserved = new Map()
  #started = new Set()
  #wars = new Map()

  constructor({territory, population, adjacency, capacities}) {
    this.#territory = new WarTerritoryLedger(territory.snapshot())
    this.#year = population.year
    const {polities, tiles} = this.#territory.snapshot()
    this.#order = polities.map(p => p.id).sort((a, b) =>
      this.#territory.ancestors(a).length - this.#territory.ancestors(b).length || cmp(a,b))
    for (const {tile, available} of capacities) {
      this.#territory.owner(tile)
      check(!this.#capacity.has(tile) && amount(available) &&
        available <= population.productionPopulation(tile), 'invalid capacity')
      this.#capacity.set(tile, available)
    }
    for (const {id: tile} of tiles) check(this.#capacity.has(tile), 'missing capacity')
    const lineage = tile => {
      const owner = this.#territory.owner(tile)
      return [owner, ...this.#territory.ancestors(owner)]
    }
    const add = (actor, target) => {
      if (actor === target) return
      const key = JSON.stringify([actor,target])
      this.#candidates.set(key, {actor,target, internal:
        this.#territory.root(actor) === this.#territory.root(target)})
    }
    for (const [a,b] of adjacency) {
      check(a !== b, 'self adjacency')
      for (const x of lineage(a)) for (const y of lineage(b)) {
        add(x,y); add(y,x)
      }
    }
  }

  get year() { return this.#year }
  get currentActor() { return this.#order[this.#cursor] ?? null }
  order() { return [...this.#order] }
  candidates() {
    return [...this.#candidates.values()].sort((a,b) =>
      this.#order.indexOf(a.actor)-this.#order.indexOf(b.actor) || cmp(a.target,b.target))
      .map(c => ({...c}))
  }
  tributeRecipient(polity) { return this.#territory.tributeRecipient(polity) }
  blockedBy(polity) { return this.#territory.ancestors(polity).filter(p => this.#started.has(p)) }
  finishActor(actor) {
    check(id(actor) && actor === this.currentActor, 'out of order')
    this.#cursor++
  }
  // External confirmed decision only. No strength comparison or declaration policy.
  recordStart({warId, actor, target, allocations}) {
    check(id(warId) && !this.#wars.has(warId), 'duplicate or invalid war id')
    check(actor === this.currentActor && id(actor), 'out of order')
    check(this.blockedBy(actor).length === 0, 'ancestor started this year')
    const candidate = this.#candidates.get(JSON.stringify([actor,target]))
    check(candidate && !candidate.internal, 'not an external candidate')
    const claims = new Map()
    for (const {tile, side, population} of allocations) {
      check(side === 'actor' || side === 'target', 'invalid side')
      const realm = side === 'actor' ? actor : target
      const owner = this.#territory.owner(tile)
      check(owner === realm || this.#territory.ancestors(owner).includes(realm), 'outside realm')
      check(amount(population) && population > 0 && population <= this.#capacity.get(tile), 'invalid allocation')
      check(!claims.has(tile) && !this.#reserved.has(tile), 'duplicate reservation')
      claims.set(tile, {tile, side, population})
    }
    // A start must include an explicit nonzero initiating allocation.
    check([...claims.values()].some(c => c.side === 'actor'), 'missing initiating allocation')
    for (const claim of claims.values()) this.#reserved.set(claim.tile, {...claim, warId})
    this.#wars.set(warId, {warId,actor,target,active:true,tiles:[...claims.keys()]})
    this.#started.add(actor)
  }
  release(warId) {
    const war = this.#wars.get(warId)
    check(war?.active, 'no active reservation')
    for (const tile of war.tiles) this.#reserved.delete(tile)
    war.active = false
    // Annual ancestor restriction deliberately survives release.
  }
  snapshot() {
    return {
      year:this.year, order:this.order(), currentActor:this.currentActor,
      started:[...this.#started].sort(),
      wars:[...this.#wars.values()].map(w => ({...w,tiles:[...w.tiles]})),
      capacities:[...this.#capacity].sort(([a],[b]) => cmp(a,b)).map(([tile,capacity]) => {
        const claim = this.#reserved.get(tile)
        const reserved = claim?.population ?? 0
        const free = capacity - reserved
        return {tile,capacity,reserved,free,warId:claim?.warId ?? null,residual:capacity-reserved-free}
      })
    }
  }
}
