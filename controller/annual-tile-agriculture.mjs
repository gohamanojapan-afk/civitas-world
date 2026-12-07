import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {regionalAnnualProposal} from '../engine/src/engine/regional-annual-proposal.mjs'
import {configuredSoilFertility} from '../engine/src/models/configured-environment.mjs'
import {count,fraction} from '../engine/src/models/numeric.mjs'
// C-008 / SM04 / SM16: a scoped annual controller, not the general world tick.
// Historical fertility is owned by permanent tiles; all participating stocks
// must be keyed by those same IDs, never by mutable computational regions.
// The caller must authorize inputs and transfer operations before this boundary.
export function commitAnnualTileAgriculture(state,expectedYear,requests,transfers=[]){
 const {world,ledgerCheckpoint}=state
 count(expectedYear,'expected year')
 if(!world||world.year!==expectedYear||!Array.isArray(world.tiles))throw new RangeError('stale or invalid world')
 const nextYear=count(expectedYear+1,'next year')
 const tiles=new Map()
 for(const t of world.tiles){if(typeof t.id!=='string'||!t.id||tiles.has(t.id))throw new RangeError('invalid permanent tile');tiles.set(t.id,t)}
 const ledger=ConservationLedger.restore(ledgerCheckpoint),before=ledger.snapshot()
 const active=new Set([...before.population.keys(),...before.food.keys()])
 if(!Array.isArray(requests)||requests.length!==active.size||!active.size)throw new RangeError('all active tiles required')
 const closing=new Map(),regions=[]
 for(const request of requests){
  const {id,input,soil,realized,overrides={}}=request
  if(!active.has(id)||closing.has(id)||!before.population.has(id)||!before.food.has(id)||!tiles.has(id))throw new RangeError('invalid active tile')
  if(Object.hasOwn(input,'fertility')||Object.hasOwn(input,'population')||Object.hasOwn(soil,'current')||Object.hasOwn(soil,'years'))throw new RangeError('controller owns opening state and annual duration')
  if(input.days!==360)throw new RangeError('360-day calendar required')
  const fertility=fraction(tiles.get(id).environment?.fertility,'historical fertility')
  closing.set(id,configuredSoilFertility({...soil,current:fertility,years:1},overrides.sm16??{}))
  regions.push({id,input:{...input,fertility},realized,overrides:overrides.sm04??{}})
 }
 // Existing proposal validates all transfer and local stock operations on a
 // detached ledger. Any error leaves caller-owned world and checkpoint intact.
 const proposal=regionalAnnualProposal(before,regions,transfers)
 const result=ledger.commit('tile-agriculture:'+expectedYear,proposal.operations)
 if(result.duplicate)throw new RangeError('annual transaction already recorded')
 const nextWorld=structuredClone(world)
 nextWorld.year=nextYear
 for(const tile of nextWorld.tiles)if(closing.has(tile.id))tile.environment.fertility=closing.get(tile.id)
 return {state:{world:nextWorld,ledgerCheckpoint:ledger.checkpoint()},proposals:proposal.proposals}
}
