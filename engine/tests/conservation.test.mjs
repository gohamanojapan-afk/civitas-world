import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ConservationLedger } from '../src/engine/conservation.mjs'

function newLedger() {
  return new ConservationLedger({
    population: new Map([['a', 20], ['b', 5]]),
    food: new Map([['a', 100], ['b', 20]]),
    inTransit: new Map([['shipment', 0]]),
    reserves: new Map([['deposit', 40]]),
    accounts: new Map([['bank', { assets: 100n, liabilities: 70n, equity: 30n }]]),
  })
}

test('population transfers and food dispatch preserve totals with transit tracked separately', () => {
  const ledger = newLedger()
  ledger.commit('dispatch', [
    { kind: 'movePopulation', from: 'a', to: 'b', amount: 7 },
    { kind: 'dispatchFood', from: 'a', to: 'shipment', amount: 50 },
  ])
  let state = ledger.snapshot()
  assert.deepEqual([...state.population.values()], [13, 12])
  assert.deepEqual([...state.food.values()], [50, 20])
  assert.equal(state.inTransit.get('shipment'), 50)

  ledger.commit('arrival', [
    { kind: 'loseFoodInTransit', source: 'shipment', amount: 5 },
    { kind: 'deliverFood', from: 'shipment', to: 'b', amount: 45 },
  ])
  state = ledger.snapshot()
  assert.equal(state.food.get('b'), 65)
  assert.equal(state.inTransit.get('shipment'), 0)
  assert.equal([...state.food.values()].reduce((a, b) => a + b, 0), 115)
})

test('a failed later operation rolls back an otherwise valid transfer and permits a corrected retry', () => {
  const ledger = newLedger()
  const before = ledger.snapshot()
  const move = { kind: 'movePopulation', from: 'a', to: 'b', amount: 4 }
  assert.throws(() => ledger.commit('mixed', [move, { kind: 'extractResource', source: 'deposit', amount: 41 }]))
  assert.deepEqual(ledger.snapshot(), before)
  const mine = { kind: 'extractResource', source: 'deposit', amount: 40 }
  assert.deepEqual(ledger.commit('mixed', [move, mine]), { duplicate: false })
  assert.deepEqual(ledger.commit('mixed', [move, mine]), { duplicate: true })
  assert.throws(() => ledger.commit('mixed', [move]), /different/)
  assert.equal(ledger.snapshot().reserves.get('deposit'), 0)
  assert.equal(ledger.snapshot().population.get('a'), 16)
})

test('unbalanced accounting rejects all updates; a balanced sheet can use bigint amounts', () => {
  const ledger = newLedger()
  const before = ledger.snapshot()
  const dispatch = { kind: 'dispatchFood', from: 'a', to: 'shipment', amount: 5 }
  const bad = { kind: 'postBalanceSheet', account: 'bank', assets: 111n, liabilities: 80n, equity: 30n }
  assert.throws(() => ledger.commit('bank', [dispatch, bad]), /unbalanced/)
  assert.deepEqual(ledger.snapshot(), before)
  ledger.commit('bank', [{ ...bad, assets: 110n }])
  assert.deepEqual(ledger.snapshot().accounts.get('bank'), { assets: 110n, liabilities: 80n, equity: 30n })
})

test('self-transfer does not create population and still validates available population', () => {
  const ledger = newLedger()
  const operation = { kind: 'movePopulation', from: 'a', to: 'a', amount: 19 }
  ledger.commit('self', [operation])
  assert.equal(ledger.snapshot().population.get('a'), 20)
  assert.throws(() => ledger.commit('excess', [{ ...operation, amount: 21 }]), RangeError)
})

test('checkpoint restores committed state and duplicate-request protection independently', () => {
  const ledger = newLedger()
  const move = [{ kind: 'movePopulation', from: 'a', to: 'b', amount: 7 }]
  ledger.commit('move', move)
  const checkpoint = ledger.checkpoint()
  const restored = ConservationLedger.restore(checkpoint)
  assert.deepEqual(restored.snapshot(), ledger.snapshot())
  assert.deepEqual(restored.commit('move', move), { duplicate: true })
  assert.equal(restored.snapshot().population.get('a'), 13)

  checkpoint.state.population.set('a', 0)
  checkpoint.journal.push(checkpoint.journal[0])
  assert.equal(restored.snapshot().population.get('a'), 13)
  assert.throws(() => ConservationLedger.restore(checkpoint), /duplicate request/)
  assert.throws(() => ConservationLedger.restore({ version: 2, journal: [] }), /unsupported/)
})

test('harvest credits on-hand stock once and can fund dispatch in one transaction', () => {
  const ledger = newLedger()
  const operations = [
    { kind: 'recordHarvest', source: 'a', amount: 30 },
    { kind: 'dispatchFood', from: 'a', to: 'shipment', amount: 120 },
  ]
  ledger.commit('harvest', operations)
  assert.equal(ledger.snapshot().food.get('a'), 10)
  assert.equal(ledger.snapshot().inTransit.get('shipment'), 120)
  const restored = ConservationLedger.restore(ledger.checkpoint())
  assert.deepEqual(restored.commit('harvest', operations), { duplicate: true })
  assert.equal(restored.snapshot().food.get('a'), 10)
  const before = restored.snapshot()
  assert.throws(() => restored.commit('failed', [
    { kind: 'recordHarvest', source: 'a', amount: 15 },
    { kind: 'dispatchFood', from: 'a', to: 'shipment', amount: 26 },
  ]), RangeError)
  assert.deepEqual(restored.snapshot(), before)
  assert.throws(() => restored.commit('fractional', [
    { kind: 'recordHarvest', source: 'a', amount: 0.5 },
  ]), RangeError)
})

test('optimized snapshots isolate physical maps and financial records',()=>{
 const l=newLedger(),a=l.snapshot(),b=l.snapshot()
 a.population.set('a',0);a.food.clear();a.inTransit.clear();a.reserves.clear();a.accounts.get('bank').assets=0n;a.accounts.clear()
 assert.deepEqual(l.snapshot(),b)
})
import {populationAfterFlows} from '../src/models/sm03.mjs'
import {foodAfterFlows} from '../src/models/sm04.mjs'
test('integer fast paths preserve large cancelling flows and reject overflow',()=>{
 const m=Number.MAX_SAFE_INTEGER
 assert.equal(populationAfterFlows({population:m,births:2,arrivals:1,deaths:2,departures:1}),m)
 assert.equal(foodAfterFlows({stock:m,produced:2,imported:1,exported:1,consumed:2,discarded:0}),m)
 assert.throws(()=>populationAfterFlows({population:m,births:1,arrivals:0,deaths:0,departures:0}))
 assert.throws(()=>foodAfterFlows({stock:m,produced:1,imported:0,exported:0,consumed:0,discarded:0}))
 assert.throws(()=>foodAfterFlows({stock:0,produced:0,imported:0,exported:1,consumed:0,discarded:0}))
})

test('capitalization atomically earmarks physical stock with exact book equity and rejects duplication',()=>{
 const s=newLedger().snapshot();s.industrialInventory=new Map([['goods:t',3]])
 const l=new ConservationLedger(s),op={kind:'capitalizeIndustrialGoods',from:'goods:t',reserve:'reserved:t',account:'capital:t',amount:2}
 assert.throws(()=>l.commit('bad',[{...op,amount:4}]))
 assert.deepEqual(l.snapshot(),s)
 l.commit('fund',[op]);const a=l.snapshot()
 assert.equal(a.industrialInventory.get('goods:t'),1);assert.equal(a.industrialInventory.get('reserved:t'),2);assert.equal(a.accounts.get('capital:t').equity,2n)
 assert.throws(()=>l.commit('duplicate',[op]));assert.deepEqual(l.snapshot(),a)
 assert.deepEqual(ConservationLedger.restore(structuredClone(l.checkpoint())).snapshot(),a)
})
