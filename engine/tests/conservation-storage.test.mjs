import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { ConservationLedger } from '../src/engine/conservation.mjs'
import { loadConservationCheckpoint, saveConservationCheckpoint } from '../src/engine/conservation-storage.mjs'

test('file checkpoint restores exact bigint values and committed request IDs', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'civitas-storage-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const file = join(dir, 'checkpoint.json')
  const ledger = new ConservationLedger({
    population: new Map([['origin', 30], ['destination', 0]]),
    food: new Map(), inTransit: new Map(), reserves: new Map(),
    accounts: new Map([['bank', {
      assets: 100000000000000000003n,
      liabilities: 100000000000000000004n,
      equity: -1n,
    }]]),
  })
  const operation = [{ kind: 'movePopulation', from: 'origin', to: 'destination', amount: 3 }]
  ledger.commit('departure', operation)
  await saveConservationCheckpoint(file, ledger)

  const restored = await loadConservationCheckpoint(file)
  assert.deepEqual(restored.snapshot(), ledger.snapshot())
  assert.deepEqual(restored.commit('departure', operation), { duplicate: true })
  assert.equal(restored.snapshot().population.get('destination'), 3)

  const good = await readFile(file, 'utf8')
  const invalid = { checkpoint: () => ({ version: 2, state: restored.snapshot(), journal: [] }) }
  await assert.rejects(saveConservationCheckpoint(file, invalid), /unsupported/)
  assert.equal(await readFile(file, 'utf8'), good)

  const corrupt = JSON.parse(good)
  corrupt.content = corrupt.content.replace('destination', 'different')
  await writeFile(file, JSON.stringify(corrupt))
  await assert.rejects(loadConservationCheckpoint(file), /checksum mismatch/)
})
