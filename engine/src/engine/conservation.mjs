import { populationAfterFlows } from '../models/sm03.mjs'
import { industrialInventoryAfter } from '../models/sm05.mjs'
import { foodAfterFlows } from '../models/sm04.mjs'
import { balanceSheetEquity, bankCreditProjection } from '../models/sm06.mjs'
import { count } from '../models/numeric.mjs'
import { reserveAfterExtraction } from '../models/sm16.mjs'

function amounts(values, name) {
  if (!(values instanceof Map)) throw new TypeError(`${name} must be a Map`)
  const result=new Map()
  for(const [id,value] of values)result.set(identifier(id),count(value,name))
  return result
}

function identifier(value) {
  if (typeof value !== 'string' || value.length === 0) throw new TypeError('nonempty identifier required')
  return value
}

function recorded(map, id) {
  if (!map.has(id)) throw new RangeError(`unknown ledger entry: ${id}`)
  return map.get(id)
}

function foodChange(stock, imported, exported) {
  return foodAfterFlows({ stock, produced: 0, imported, exported, consumed: 0, discarded: 0 })
}

function populationChange(population, arrivals, departures) {
  return populationAfterFlows({ population, births: 0, deaths: 0, arrivals, departures })
}

function balancedSheet(assets, liabilities, equity) {
  if (balanceSheetEquity(assets, liabilities) !== equity) {
    throw new RangeError('unbalanced financial statement')
  }
  return { assets, liabilities, equity }
}

function normalize(operation) {
  const { kind } = operation
  switch (kind) {
    case 'capitalizeIndustrialGoods':
      if(!Number.isSafeInteger(operation.amount)||operation.amount<1||operation.from===operation.reserve)throw new RangeError('positive distinct capital contribution required')
      return [kind,identifier(operation.from),identifier(operation.reserve),operation.amount,identifier(operation.account)]
    case 'moveIndustrialStock':
    case 'movePopulation':
    case 'dispatchFood':
    case 'deliverFood':
      return [kind, identifier(operation.from), identifier(operation.to), count(operation.amount, 'amount')]
    case 'recordBirths':
    case 'recordDeaths':
    case 'consumeFood':
    case 'discardFood':
    case 'recordHarvest':
    case 'loseFoodInTransit':
    case 'extractResource':
      return [kind, identifier(operation.source), count(operation.amount, 'amount')]
    case 'industrialStockFlow':
      return [kind,identifier(operation.source),count(operation.produced,'produced'),count(operation.consumed,'consumed'),count(operation.discarded,'discarded')]
    case 'interbankDepositPayment': {
      const ids=[operation.payerBankAccount,operation.payer,operation.payeeBankAccount,operation.payee,operation.payerCentralAccount,operation.payerReserveAccount,operation.payeeCentralAccount,operation.payeeReserveAccount].map(identifier)
      if(new Set(ids).size!==8||typeof operation.amount!=='bigint'||operation.amount<0n)throw new RangeError('invalid interbank payment')
      return [kind,...ids,operation.amount.toString()]
    }
    case 'sameBankDepositPayment': {
      const ids=[operation.payerBankAccount,operation.payer,operation.payeeBankAccount,operation.payee].map(identifier)
      if(new Set(ids).size!==4||typeof operation.amount!=='bigint'||operation.amount<0n)throw new RangeError('invalid deposit payment')
      return [kind,...ids,operation.amount.toString()]
    }
    case 'bilateralCredit':
      if (![operation.issued, operation.repaid].every(v => typeof v === 'bigint' && v >= 0n)) throw new RangeError('invalid credit amount')
      if (operation.bank === operation.borrower) throw new RangeError('distinct counterparties required')
      return [kind, identifier(operation.bank), identifier(operation.borrower), operation.issued.toString(), operation.repaid.toString()]
    case 'openZeroAccount':
      return [kind, identifier(operation.account)]
    case 'postBalanceSheet':
      if (![operation.assets, operation.liabilities, operation.equity].every(x => typeof x === 'bigint')) {
        throw new TypeError('financial amounts must be bigint')
      }
      return [kind, identifier(operation.account), operation.assets.toString(),
        operation.liabilities.toString(), operation.equity.toString()]
    default:
      throw new RangeError(`unknown conservation operation: ${kind}`)
  }
}

function storedOperation(operation) {
  if (!Array.isArray(operation)) throw new TypeError('invalid journal operation')
  const [kind, from, to, amount, equity] = operation
  switch (kind) {
    case 'capitalizeIndustrialGoods':
      return normalize({kind,from,reserve:to,amount,account:equity})
    case 'moveIndustrialStock':
    case 'movePopulation':
    case 'dispatchFood':
    case 'deliverFood':
      return normalize({ kind, from, to, amount })
    case 'recordBirths':
    case 'recordDeaths':
    case 'consumeFood':
    case 'discardFood':
    case 'recordHarvest':
    case 'loseFoodInTransit':
    case 'extractResource':
      return normalize({ kind, source: from, amount: to })
    case 'industrialStockFlow':
      return normalize({kind,source:from,produced:to,consumed:amount,discarded:equity})
    case 'interbankDepositPayment':
      if(typeof operation[9]!=='string')throw new TypeError('invalid journal interbank amount')
      return normalize({kind,payerBankAccount:from,payer:to,payeeBankAccount:amount,payee:equity,payerCentralAccount:operation[5],payerReserveAccount:operation[6],payeeCentralAccount:operation[7],payeeReserveAccount:operation[8],amount:BigInt(operation[9])})
    case 'sameBankDepositPayment':
      if(typeof operation[5]!=='string')throw new TypeError('invalid journal payment amount')
      return normalize({kind,payerBankAccount:from,payer:to,payeeBankAccount:amount,payee:equity,amount:BigInt(operation[5])})
    case 'bilateralCredit':
      if (![amount,equity].every(v => typeof v === 'string')) throw new TypeError('invalid journal credit amount')
      return normalize({kind,bank:from,borrower:to,issued:BigInt(amount),repaid:BigInt(equity)})
    case 'openZeroAccount':
      return normalize({kind,account:from})
    case 'postBalanceSheet':
      if (![to, amount, equity].every(value => typeof value === 'string')) {
        throw new TypeError('invalid journal financial amount')
      }
      return normalize({ kind, account: from, assets: BigInt(to), liabilities: BigInt(amount), equity: BigInt(equity) })
    default:
      throw new RangeError('unknown journal operation')
  }
}

function transfer(donor, receiver, from, to, amount, change) {
  const before = recorded(donor, from)
  recorded(receiver, to)
  if (donor === receiver && from === to) {
    change(before, 0, amount)
    return
  }
  donor.set(from, change(before, 0, amount))
  receiver.set(to, change(recorded(receiver, to), amount, 0))
}

function apply(draft, [kind, from, to, amount, equity, extra, reserveFrom, centralTo, reserveTo, paymentAmount]) {
  switch (kind) {
    case 'capitalizeIndustrialGoods': {
      // Earmark existing finished goods, not a newly minted monetary stock.
      if(!draft.industrialInventory||draft.industrialInventory.has(to)||draft.accounts.has(equity))throw new RangeError('capital reserve or account already exists')
      const left=industrialInventoryAfter(recorded(draft.industrialInventory,from),0,0,0,amount,0)
      draft.industrialInventory.set(from,left)
      draft.industrialInventory.set(to,amount)
      draft.accounts.set(equity,balancedSheet(BigInt(amount),0n,BigInt(amount)))
      break
    }
    case 'moveIndustrialStock':
      if(!draft.industrialInventory)throw new RangeError('industrial inventory not configured')
      transfer(draft.industrialInventory,draft.industrialInventory,from,to,amount,(stock,receipts,sales)=>industrialInventoryAfter(stock,0,receipts,0,sales,0))
      break
    case 'movePopulation':
      transfer(draft.population, draft.population, from, to, amount, populationChange)
      break
    case 'dispatchFood':
      transfer(draft.food, draft.inTransit, from, to, amount, foodChange)
      break
    case 'deliverFood':
      transfer(draft.inTransit, draft.food, from, to, amount, foodChange)
      break
    case 'recordBirths':
    case 'recordDeaths':
      draft.population.set(from, populationAfterFlows({population:recorded(draft.population,from),births:kind==='recordBirths'?to:0,deaths:kind==='recordDeaths'?to:0,arrivals:0,departures:0}))
      break
    case 'consumeFood':
    case 'discardFood':
      draft.food.set(from, foodAfterFlows({stock:recorded(draft.food,from),produced:0,imported:0,exported:0,consumed:kind==='consumeFood'?to:0,discarded:kind==='discardFood'?to:0}))
      break
    case 'recordHarvest':
      draft.food.set(from, foodAfterFlows({
        stock: recorded(draft.food, from), produced: to,
        imported: 0, exported: 0, consumed: 0, discarded: 0,
      }))
      break
    case 'loseFoodInTransit':
      draft.inTransit.set(from, foodChange(recorded(draft.inTransit, from), 0, to))
      break
    case 'extractResource':
      draft.reserves.set(from, reserveAfterExtraction(recorded(draft.reserves, from), to))
      break
    case 'industrialStockFlow':
      if(!draft.industrialInventory)throw new RangeError('industrial inventory not configured')
      draft.industrialInventory.set(from,industrialInventoryAfter(recorded(draft.industrialInventory,from),to,0,amount,0,equity))
      break
    case 'interbankDepositPayment':
      // Two mirrored transfers in the same atomic draft. Central bank
      // reserve liabilities mirror the commercial banks' reserve assets.
      // Caller verifies common currency, central bank and account ownership.
      apply(draft,['sameBankDepositPayment',from,to,amount,equity,paymentAmount])
      apply(draft,['sameBankDepositPayment',extra,reserveFrom,centralTo,reserveTo,paymentAmount])
      break
    case 'sameBankDepositPayment': {
      // Caller must establish that both bank subaccounts belong to the same
      // bank and currency. No interbank reserve settlement is implied.
      const a=recorded(draft.accounts,from),p=recorded(draft.accounts,to)
      const b=recorded(draft.accounts,amount),q=recorded(draft.accounts,equity)
      const n=BigInt(extra)
      if(a.assets!==p.liabilities||a.liabilities!==p.assets||b.assets!==q.liabilities||b.liabilities!==q.assets)throw new RangeError('deposit counterparty mismatch')
      if(n>p.assets)throw new RangeError('insufficient deposit')
      draft.accounts.set(from,balancedSheet(a.assets,a.liabilities-n,a.equity+n))
      draft.accounts.set(to,balancedSheet(p.assets-n,p.liabilities,p.equity-n))
      draft.accounts.set(amount,balancedSheet(b.assets,b.liabilities+n,b.equity-n))
      draft.accounts.set(equity,balancedSheet(q.assets+n,q.liabilities,q.equity+n))
      break
    }
    case 'bilateralCredit': {
      // Dedicated bilateral subaccounts: bank loan equals borrower debt,
      // bank deposit liability equals borrower deposit asset. Same currency.
      const bank=recorded(draft.accounts,from), borrower=recorded(draft.accounts,to)
      if(bank.assets!==borrower.liabilities||bank.liabilities!==borrower.assets)throw new RangeError('credit counterparty mismatch')
      const next=bankCreditProjection(bank.assets,bank.liabilities,bank.equity,BigInt(amount),BigInt(equity),0n)
      draft.accounts.set(from,balancedSheet(next.loans,next.deposits,next.equity))
      draft.accounts.set(to,balancedSheet(next.deposits,next.loans,borrower.equity))
      break
    }
    case 'openZeroAccount':
      if(draft.accounts.has(from))throw new RangeError('account already exists')
      draft.accounts.set(from,balancedSheet(0n,0n,0n))
      break
    case 'postBalanceSheet':
      recorded(draft.accounts, from)
      draft.accounts.set(from, balancedSheet(BigInt(to), BigInt(amount), BigInt(equity)))
      break
  }
}

// A scoped, in-memory transaction path. Callers supply typed ledger IDs;
// commodity classification, authorization and persistence are separate concerns.
// A checkpoint emitted by this module carries a private weak validation
// cache. Only exact, unchanged immutable fingerprints may skip re-parsing.
// Reloaded/edited checkpoints still use the full validation path.
const verifiedJournals=new WeakMap()
export class ConservationLedger {
  #state
  #journal = new Map()

  constructor({ population, food, inTransit, reserves, accounts, industrialInventory }) {
    if (!(accounts instanceof Map)) throw new TypeError('accounts must be a Map')
    this.#state = {
      population: amounts(population, 'population'),
      food: amounts(food, 'food'),
      inTransit: amounts(inTransit, 'in-transit food'),
      reserves: amounts(reserves, 'reserves'),
      ...(industrialInventory===undefined?{}:{industrialInventory:amounts(industrialInventory,'industrial inventory')}),
      accounts: new Map([...accounts].map(([id, { assets, liabilities, equity }]) =>
        [identifier(id), balancedSheet(assets, liabilities, equity)])),
    }
  }

  snapshot() {
    // Physical maps hold primitive integers and account records only BigInts.
    const s=this.#state
    return {population:new Map(s.population),food:new Map(s.food),inTransit:new Map(s.inTransit),reserves:new Map(s.reserves),...(s.industrialInventory===undefined?{}:{industrialInventory:new Map(s.industrialInventory)}),accounts:new Map(Array.from(s.accounts,([id,a])=>[id,{...a}]))}
  }

  checkpoint() {
    const checkpoint={version:1,state:this.snapshot(),journal:[...this.#journal]}
    verifiedJournals.set(checkpoint,[...this.#journal])
    return checkpoint
  }

  static restore(checkpoint) {
    if (checkpoint?.version !== 1 || !Array.isArray(checkpoint.journal)) {
      throw new RangeError('unsupported conservation checkpoint')
    }
    const ledger = new ConservationLedger(checkpoint.state)
    const verified=verifiedJournals.get(checkpoint)
    const unchanged=verified?.length===checkpoint.journal.length&&verified.every(([id,fingerprint],i)=>{const entry=checkpoint.journal[i];return Array.isArray(entry)&&entry.length===2&&entry[0]===id&&entry[1]===fingerprint})
    if(unchanged){ledger.#journal=new Map(verified);return ledger}
    for (const entry of checkpoint.journal) {
      if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[1] !== 'string') {
        throw new TypeError('invalid journal entry')
      }
      const [id, fingerprint] = entry
      identifier(id)
      if (ledger.#journal.has(id)) throw new RangeError('duplicate request ID in checkpoint')
      const operations = JSON.parse(fingerprint)
      if (!Array.isArray(operations) || operations.length === 0 ||
          JSON.stringify(operations.map(storedOperation)) !== fingerprint) {
        throw new RangeError('invalid journal fingerprint')
      }
      ledger.#journal.set(id, fingerprint)
    }
    return ledger
  }

  commit(requestId, operations) {
    identifier(requestId)
    if (!Array.isArray(operations) || operations.length === 0) {
      throw new TypeError('a transaction requires at least one operation')
    }
    const normalized = operations.map(normalize)
    const fingerprint = JSON.stringify(normalized)
    if (this.#journal.has(requestId)) {
      if (this.#journal.get(requestId) !== fingerprint) {
        throw new RangeError('request ID was already used with different operations')
      }
      return { duplicate: true }
    }

    const draft = this.snapshot()
    for (const operation of normalized) apply(draft, operation)
    this.#state = draft
    this.#journal.set(requestId, fingerprint)
    return { duplicate: false }
  }
}
