// Independent Civitas continuous population accounting; no combat or routing.
import {finite, nonnegative, fraction, count} from './numeric.mjs'

function id(value) {
  if (typeof value !== 'string' || !value) throw new RangeError('nonempty id required')
  return value
}

export class WarPopulationLedger {
  #settlements = new Map()
  #groups = new Map()
  #year
  constructor(settlements, year = 0) {
    this.#year = count(year, 'year')
    for (const {id: origin, population} of settlements) {
      id(origin)
      if (this.#settlements.has(origin)) throw new RangeError('duplicate settlement')
      nonnegative(population, 'population')
      this.#settlements.set(origin, {id: origin, initial: population, civilian: population, externalNet: 0, dead: 0})
    }
  }
  #settlement(origin) {
    const s = this.#settlements.get(origin)
    if (!s) throw new RangeError('unknown settlement')
    return s
  }
  #out(groupId) {
    const g = this.#groups.get(groupId)
    if (!g || g.state === 'returned') throw new RangeError('group not deployed')
    return g
  }
  get year() { return this.#year }
  productionPopulation(origin) { return this.#settlement(origin).civilian }
  // Caller supplies amount; no recruitment policy is introduced here.
  mobilize({id: groupId, origin, population, sm}) {
    id(groupId)
    const s = this.#settlement(origin)
    fraction(sm, 'SM')
    nonnegative(population, 'population')
    if (this.#groups.has(groupId)) throw new RangeError('duplicate group id')
    if (sm === 0 || population === 0) return null
    if (population > s.civilian) throw new RangeError('insufficient civilian population')
    if (population * sm === 0) throw new RangeError('strength underflow')
    const g = {id: groupId, origin, initial: population, sm, remaining: population,
      dead: 0, state: 'deployed', departureYear: this.#year}
    s.civilian -= population
    this.#groups.set(groupId, g)
    return {...g}
  }
  // Use one absolute residual representation per update; never subtract a loss twice.
  recordRemaining(groupId, remaining) {
    const g = this.#out(groupId)
    nonnegative(remaining, 'remaining')
    if (remaining > g.remaining) throw new RangeError('remaining cannot increase')
    const s = this.#settlement(g.origin)
    const loss = g.remaining - remaining
    const dead = g.initial - remaining
    const settlementDead = finite(s.dead + loss, 'settlement deaths')
    g.remaining = remaining
    g.dead = dead
    s.dead = settlementDead
    return {...g}
  }
  recordStrength(groupId, strength) {
    const g = this.#out(groupId)
    nonnegative(strength, 'strength')
    const current = g.remaining * g.sm
    if (strength > current) throw new RangeError('strength cannot increase')
    // Avoid round-trip loss and a possible one-ULP increase on an unchanged input.
    return this.recordRemaining(groupId, strength === current ? g.remaining : Math.min(g.remaining, strength / g.sm))
  }
  markReturning(groupId) {
    const g = this.#out(groupId)
    g.state = 'returning'
    return {...g}
  }
  returnHome(groupId) {
    const g = this.#out(groupId)
    const s = this.#settlement(g.origin)
    s.civilian = finite(s.civilian + g.remaining, 'civilian')
    g.state = 'returned'
    return {...g}
  }
  // Explicit externally decided change only; no birth/death/migration rule.
  bookCivilianChange(origin, delta) {
    const s = this.#settlement(origin)
    finite(delta, 'external change')
    const civilian = nonnegative(s.civilian + delta, 'civilian')
    const externalNet = finite(s.externalNet + delta, 'external net')
    s.civilian = civilian
    s.externalNet = externalNet
  }
  nextYear() { this.#year = count(this.#year + 1, 'year'); return this.#year }
  // Pure decision boundary: event timing/precedence belongs to future integration.
  zeroSMDecision(origin, currentSM, defending = false) {
    this.#settlement(origin)
    fraction(currentSM, 'current SM')
    return {withdraw: currentSM === 0 ? [...this.#groups.values()].filter(g =>
      g.origin === origin && g.state === 'deployed').map(g => g.id) : [],
      surrender: currentSM === 0 && defending === true}
  }
  snapshot() {
    const groups = [...this.#groups.values()].map(g => ({...g}))
    const settlements = [...this.#settlements.values()].map(s => {
      const military = groups.filter(g => g.origin === s.id && g.state !== 'returned')
        .reduce((sum, g) => sum + g.remaining, 0)
      return {...s, military, residual: s.initial + s.externalNet - s.civilian - military - s.dead}
    })
    return {year: this.#year, settlements, groups}
  }
}
