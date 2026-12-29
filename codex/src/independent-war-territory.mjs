// Standalone fictional territory registry; does not update the Codex controller.
import {validateNestedMembership} from './sovereignty.mjs'

function id(value) {
  if (typeof value !== 'string' || !value) throw new RangeError('nonempty id required')
  return value
}
const sorted = values => [...values].sort()

export class WarTerritoryLedger {
  #parents = new Map()
  #owners = new Map()
  constructor({polities, tiles}) {
    for (const {id: polity, overlord} of polities) {
      id(polity)
      if (this.#parents.has(polity)) throw new RangeError('duplicate polity')
      this.#parents.set(polity, overlord)
    }
    this.#validate(this.#parents)
    for (const {id: tile, owner} of tiles) {
      id(tile); this.#polity(owner)
      if (this.#owners.has(tile)) throw new RangeError('duplicate tile')
      this.#owners.set(tile, owner)
    }
  }
  #polity(polity) {
    if (!this.#parents.has(polity)) throw new RangeError('unknown polity')
  }
  #validate(parents) {
    for (const parent of parents.values()) {
      if (parent !== null && !parents.has(parent)) throw new RangeError('unknown overlord')
    }
    validateNestedMembership([...parents].filter(([, parent]) => parent !== null)
      .map(([memberId, communityId]) => ({memberId, communityId})))
  }
  directOverlord(polity) { this.#polity(polity); return this.#parents.get(polity) }
  tributeRecipient(polity) { return this.directOverlord(polity) }
  owner(tile) {
    if (!this.#owners.has(tile)) throw new RangeError('unknown tile')
    return this.#owners.get(tile)
  }
  ancestors(polity) {
    this.#polity(polity)
    const result = []
    for (let p = this.#parents.get(polity); p !== null; p = this.#parents.get(p)) result.push(p)
    return result
  }
  root(polity) { return this.ancestors(polity).at(-1) ?? polity }
  realmPolities(polity) {
    this.#polity(polity)
    return sorted([...this.#parents.keys()].filter(p => p === polity || this.ancestors(p).includes(polity)))
  }
  directTiles(polity) {
    this.#polity(polity)
    return sorted([...this.#owners].filter(([, owner]) => owner === polity).map(([tile]) => tile))
  }
  realmTiles(polity) {
    const members = new Set(this.realmPolities(polity))
    return sorted([...this.#owners].filter(([, owner]) => members.has(owner)).map(([tile]) => tile))
  }
  // Called only after an external political decision; does not decide when it is allowed.
  setOverlord(polity, overlord) {
    this.#polity(polity)
    const next = new Map(this.#parents)
    next.set(polity, overlord)
    this.#validate(next)
    this.#parents = next
  }
  // Called only after external confirmation of direct ownership transfer.
  transferTile(tile, newOwner) {
    this.owner(tile); this.#polity(newOwner)
    this.#owners.set(tile, newOwner)
  }
  snapshot() {
    return {
      polities: sorted(this.#parents.keys()).map(id => ({id, overlord: this.#parents.get(id)})),
      tiles: sorted(this.#owners.keys()).map(id => ({id, owner: this.#owners.get(id)}))
    }
  }
}
