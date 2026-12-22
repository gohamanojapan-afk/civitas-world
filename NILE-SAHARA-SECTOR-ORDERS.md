# NS004a — funded sector job posting
Status: implemented and tested in an isolated four-region fixture; not activated in annual simulation. The frozen 457-tile control is unchanged.

## Scope
- Reuses the integer ConservationLedger industrial-stock transfer path and real-goods escrow pattern of controller/prototype-tool-preorders.mjs.
- Sector constraints follow controller/prototype-tool-economy.mjs (mine reserves and smithing inputs) and controller/prototype-temporary-cargo.mjs (physical freight and spare capacity). Existing annual agriculture and sector modules are not replaced.
- Pure affordability calculation: engine/src/models/funded-job-lots.mjs; controller law: controller/prototype-funded-sector-orders.mjs.
- Caller submits known buyer commitment, employer, funded wage, non-wage allowance, lot size, and explicit site/resource claims. No orders based on shortage alone.
- Accepted whole-lot count is the minimum of requested lots, employer spendable goods / lot cost, buyer spendable goods / lot price, and each physical claim's available lots. Each division rounds down. Protected goods stay outside spendable funds.
- Private employer forecast margin must be positive. Provisional competition priority is expected margin per worker-day, then order ID; this is NOT a model of altruistic, government or speculative investment.
- Wages + non-wage allowance and purchase price are transferred from existing accounts to separate escrow accounts. All jobs in a batch share the same opening cash and resource book; projected sales cannot finance another order in that batch. A stale balance or resource claim invalidates posting. Cancellation returns both deposits to the original payers as recorded in the posting journal.
- Resource reservations are logical within one trusted controller batch, not physical extraction or global lock. Do not run independent overlapping batches. NS005 must consume or release the shared claims within the same settlement cycle. Escrow IDs must be unique per posting lifetime. No production, actual wages, labor movement, sale or profit at posting.

## Reproduction
`node --test engine/tests/funded-sector-orders.test.mjs`

Fixture: controller/nile-sahara-sector-order-lab.mjs. All capacities, orders, prices, budgets are synthetic, scaled integer goods units, not real historical estimates. Four locations: farm, mine, labor source, industrial settlement. Orders are provided to test feasibility, not generated endogenously.

| Sector | Requested lots | Funded lots | Requested person-days | Wage goods reserved | Employer total reserved | Buyer reserved |
|---|---:|---:|---:|---:|---:|---:|
| Farm | 10 | 4 | 40 | 200 | 280 | 480 |
| Mine | 8 | 3 | 30 | 180 | 210 | 420 |
| Craft | 4 | 2 | 20 | 100 | 120 | 320 |
| Transport | 10 | 3 | 15 | 90 | 150 | 270 |
| Total | 32 | 12 | 105 | 570 | 760 | 1490 |

Operating allowance 190; expected margin 730 (not recognized profit). All balances conserved; food, population, reserves and transit untouched. Exact reversal when canceled before matching. Tests reject unfunded buyer/employer, insufficient water, ore, metal, cargo, route capacity, protected balance and nonpositive margin; also check shared constraints, deterministic ordering, stale snapshots and duplicate posting.

## Next
Complete NS004 with sector-specific order generation from actual annual production opportunities and buyer demand. NS005: wage matching with shared regional worker-day availability, funded settlement and actual production using the reserved capacity; handle partial fulfillment and release. Then NS006 travel, subsistence and return, and NS007 savings. No revised 457-tile outcome should be claimed until integration and matched experiment.
