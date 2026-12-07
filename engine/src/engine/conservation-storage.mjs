import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

import { ConservationLedger } from './conservation.mjs'

const amountFields = ['population', 'food', 'inTransit', 'reserves']

function digest(value) {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

function encode(ledger) {
  const { version, state, journal } = ledger.checkpoint()
  const payload = Object.fromEntries(amountFields.map(key => [key, [...state[key]]]))
  if(state.industrialInventory!==undefined)payload.industrialInventory=[...state.industrialInventory]
  payload.accounts = [...state.accounts].map(([id, sheet]) => [
    id, sheet.assets.toString(), sheet.liabilities.toString(), sheet.equity.toString(),
  ])
  const content = JSON.stringify({ version, state: payload, journal })
  return JSON.stringify({ content, sha256: digest(content) })
}

function uniqueEntries(entries, length) {
  if (!Array.isArray(entries)) throw new TypeError('expected ledger entries')
  const seen = new Set()
  for (const entry of entries) {
    if (!Array.isArray(entry) || entry.length !== length || seen.has(entry[0])) {
      throw new TypeError('malformed or duplicated ledger entry')
    }
    seen.add(entry[0])
  }
  return entries
}

function amount(text) {
  if (typeof text !== 'string' || !/^(?:0|-?[1-9][0-9]*)$/.test(text)) {
    throw new TypeError('noncanonical financial amount')
  }
  return BigInt(text)
}

function decode(text) {
  const { content, sha256 } = JSON.parse(text)
  if (typeof content !== 'string' || sha256 !== digest(content)) {
    throw new RangeError('checkpoint checksum mismatch')
  }
  const { version, state, journal } = JSON.parse(content)
  const tables = Object.fromEntries(amountFields.map(key => [key, new Map(uniqueEntries(state[key], 2))]))
  if(state.industrialInventory!==undefined)tables.industrialInventory=new Map(uniqueEntries(state.industrialInventory,2))
  tables.accounts = new Map(uniqueEntries(state.accounts, 4).map(([id, assets, liabilities, equity]) => [
    id, { assets: amount(assets), liabilities: amount(liabilities), equity: amount(equity) },
  ]))
  return ConservationLedger.restore({ version, state: tables, journal })
}

// The caller serializes concurrent saves to the same filename.
export async function saveConservationCheckpoint(path, ledger) {
  const serialized = encode(ledger)
  const staging = await mkdtemp(join(dirname(path), '.civitas-checkpoint-'))
  const temp = join(staging, 'checkpoint.json')
  try {
    await writeFile(temp, serialized, { encoding: 'utf8', flag: 'wx', mode: 0o600 })
    await loadConservationCheckpoint(temp)
    await rename(temp, path)
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}

export async function loadConservationCheckpoint(path) {
  return decode(await readFile(path, 'utf8'))
}

export {encode as encodeConservationCheckpoint,decode as decodeConservationCheckpoint}
