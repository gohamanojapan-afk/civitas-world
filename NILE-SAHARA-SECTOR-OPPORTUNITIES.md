# NS004b — inventory-driven funded job opportunity generation
Status: four-region isolated integration. Annual world market/productivity adapters, actual transport admission and endogenous quotes remain open. Frozen 457-tile control is unchanged.

## Rules
engine/src/models/sector-demand.mjs separates integer math from controller/prototype-sector-opportunities.mjs (world policy). Reuses NS004a funding and shared physical claim limits, NS005a worker-day matching and NS005b production/delivery. Existing quarterly work and temporary cargo controllers are precedents for market admission, paid orders and residual physical capacity; no replacement of annual modules yet.

A demand record identifies the buyer, its physical commodity account, and target inventory. The current inventory is read from the ledger, not from a supplied requested-lot count. Gap = max(0, target − opening buyer stock). Accessible producer-owned unsold stock is conservatively subtracted before new production is commissioned; the old stock is not sold by this controller. For freight, seller-owned opening cargo is the input, not an offset to destination demand. A provisional recipe provides physical output per lot; a whole lot must fit the remaining target gap. A known allowed market, positive ask/bid, ask ≤ bid, employer margin > 0, actual funds on both sides and shared resource capacity must all permit the order. The ask is the agreed lot price; actual quotes are supplied, not endogenously discovered. Protected goods cannot finance purchase.

All eligible rival suppliers share the same demand-unit book inside the existing funded-order planner. Requested quantities per rival may overlap, but accepted reservations cannot exceed the target. Unfunded or physically limited rival reservations do not burn demand. Priority remains forecast margin per labor-day then order ID (provisional private-sector rule, not cheapest-supplier market optimization). Common buyer-owned receiving stock can accept actual deliveries from distinct sellers; physical output accounts must not alias payment accounts or unrelated stocks. Buyer and seller stock readings are checked again before posting and settlement; production recipe quantity/destination must match reservation. No forced job on shortage alone. Logical reservations last one batch; remaining demand is **unreserved demand**, not actual final shortage (labor can fail). No automatic seller inventory liquidation, sub-lot purchases, demand price discovery, global reservation across overlapping batches, travel, or integration with annual food and tool population accounting.

## Reproduce
`node --test engine/tests/sector-opportunities.test.mjs`

Fixture controller/nile-sahara-sector-opportunity-lab.mjs inherits NS005b production and real ledger operations. It discards old requested-lot counts; targets are provisional: food wholesale pickup 8m kcal, ore 6, tools 2, destination workers daily food proxy 2,400 kcal × 20 residents × 90 days = 4.32m kcal. Quotes from synthetic previous fixture; destination resident stock initially 0.

| Case | Destination food gap initially (kcal) | Freight lots funded | Food delivered (kcal) |
|---|---:|---:|---:|
| Base | 4,320,000 | 3 | 3,000,000 |
| Destination already stocked | 0 | 0 | 0 |
| Buyer goods zero | 4,320,000 | 0 | 0 |
| Bid 89 vs ask 90 | 4,320,000 | 0 | 0 |
| Route closed | 4,320,000 | 0 | 0 |
| Opening offered cargo 1m | 4,320,000 | 1 | 1,000,000 |
| Buyer goods 179 (90 per lot) | 4,320,000 | 1 | 1,000,000 |
| Two rival merchants, ample labor | 4,320,000 | 4 combined | 4,000,000 |

Base: 12 funded lots/105 days and 11 executed lots/95 days, wages 520, same physical results as NS005b, now without provided job counts. Actual food gap remains 1.32m before consumption; craft one tool remains unmet because labor, despite both lots reserved. Rival arm allocates 3+1 lots, no double reservation; 0.32m kcal remains below the one-million lot scale. Zero demand leaves all opening balances unchanged. Eighteen new tests include missing funds, closure, price rejection, shared demand, stale stock, recipe tampering and deterministic allocation.

Next: connect actual quarterly market observation and regional price/technology adapters; use existing stock sales before new production while preserving cash, resident food, ownership, and shared worker/capacity accounting. NS006 travel/subsistence after admission. No integrated 457-tile outcomes yet.
