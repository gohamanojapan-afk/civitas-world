// Independent fictional game transition; no combat, routing, diplomacy, or annual scheduler.
import {WarTerritoryLedger} from './independent-war-territory.mjs'

const check = (ok, message) => { if (!ok) throw new RangeError(message) }
const validId = x => typeof x === 'string' && x.length > 0
const finiteNonnegative = x => Number.isFinite(x) && x >= 0
const PAUSE_DAYS = 4

export function beginWarPause({territory,population,battle,positions,adjacency}) {
  const nextTerritory = new WarTerritoryLedger(territory.snapshot())
  const {id,day,outcome,tile,defender,acquirer} = battle
  check(validId(id) && finiteNonnegative(day) && Number.isFinite(day+PAUSE_DAYS) &&
    day+PAUSE_DAYS-day===PAUSE_DAYS, 'invalid battle clock or id')
  check(['attacker-won','defender-won','draw'].includes(outcome), 'unconfirmed outcome')
  check(nextTerritory.owner(tile)===defender, 'stale defender ownership')
  nextTerritory.directOverlord(acquirer)
  check(acquirer!==defender, 'same owner')
  const populationSnapshot=population.snapshot()
  const groups=new Map(populationSnapshot.groups.map(g=>[g.id,g]))
  const settlements=new Set(populationSnapshot.settlements.map(s=>s.id))
  check(settlements.has(tile),'battle tile is not a settlement')
  const links=new Set()
  for(const [a,b] of adjacency){
    nextTerritory.owner(a);nextTerritory.owner(b)
    check(a!==b,'invalid edge')
    links.add(JSON.stringify([a,b]));links.add(JSON.stringify([b,a]))
  }
  const seen=new Set()
  const moves=positions.map(p=>{
    const group=groups.get(p.id)
    check(group && group.state!=='returned' && !seen.has(p.id),'unknown, returned or duplicate group')
    seen.add(p.id)
    check(['stationary','outbound','returning'].includes(p.motion),'invalid motion')
    check((p.motion==='returning')===(group.state==='returning') ||
      p.motion==='stationary','motion inconsistent with ledger')
    nextTerritory.owner(p.tile)
    if(p.motion==='stationary'){
      check(p.nextTile===undefined && p.remainingDays===undefined,'stationary position has movement')
      return {id:p.id,motion:p.motion,tile:p.tile,nextTile:p.tile,offset:0,normalized:false}
    }
    check(links.has(JSON.stringify([p.tile,p.nextTile])),'next tile not adjacent')
    check(finiteNonnegative(p.remainingDays),'invalid remaining days')
    return {id:p.id,motion:p.motion,tile:p.tile,nextTile:p.nextTile,
      offset:Math.min(PAUSE_DAYS,p.remainingDays),normalized:p.remainingDays>PAUSE_DAYS}
  })
  // This single battle event may change exactly one directly owned tile.
  if(outcome==='attacker-won')nextTerritory.transferTile(tile,acquirer)
  const ownership=nextTerritory.snapshot()
  const endDay=day+PAUSE_DAYS
  // Querying the immutable pause does not consume population or move past the next center.
  return Object.freeze({
    snapshot(atDay){
      check(Number.isFinite(atDay) && atDay>=day && atDay<=endDay,'outside pause')
      const elapsed=atDay-day
      return {battleId:id,startDay:day,endDay,day:atDay,
        phase:atDay===endDay?'evaluation-ready':'ceasefire',
        occupied:outcome==='attacker-won'?[tile]:[],
        ownership:structuredClone(ownership),population:structuredClone(populationSnapshot),
        positions:moves.map(m=>({id:m.id,motion:m.motion,
          tile:elapsed>=m.offset?m.nextTile:m.tile,
          nextTile:m.nextTile,atCenter:elapsed>=m.offset,
          held:elapsed>=m.offset && atDay<endDay,
          centerDay:day+m.offset,normalized:m.normalized}))}
    }
  })
}
