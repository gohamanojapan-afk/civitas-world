# NS005b — physical production and funded sale settlement
Status: isolated four-region experiment; annual world not activated. NS004 annual endogenous request generation remains open. Frozen 457-tile control is unchanged.

## Implementation
controller/prototype-sector-production.mjs reuses ConservationLedger's recordHarvest, extractResource, industrialStockFlow, dispatchFood, deliverFood and moveIndustrialStock operations, the existing SM05 operatingProfit arithmetic, and the NS004a/NS005a funding and labor constraints. The existing tool economy, temporary cargo and job-lot controllers are precedents for actual material use, cargo seller payment and output. They are not replaced or run twice.

The trusted controller supplies sector recipes and buyer acceptance limits. Match only staffed, funded, physically reserved lots. Farm harvest has a provisional explicit yield per lot; mining transfers extracted reserve units into ore stock; craft consumes its reserved material and produces the specified output; transport moves seller-owned offered food (separated from resident food) and pays its owner. Farm and industrial deliveries are **local buyer-owned pickup stock**, not free interregional movement. Freight is an immediate period-level dispatch/delivery of opening cargo, limited by the reserved route and buyer acceptance. New harvest is not silently reused as freight in the same batch. Recipes and ownership provenance are trusted controller inputs, not a general external order authorization mechanism.

Production is distinct from sale: farm, mine and craft workers are paid when lots are produced; subsequent buyer acceptance may be smaller. Unsold output remains in producer stock, and unused buyer funds return to the buyer. Freight is dispatched only for accepted purchases; cancelled freight does not use labor or pay wages. Production operating allowances are consumed goods; freight allowance pays the cargo owner. Raw metal has physical stock accounting but no acquisition-cost valuation here. Cash margin = receipts − wages − operating goods; it is not full economic profit (inventory value, historical input costs, depreciation and financing omitted).

Refactored NS005a payroll into a plan and a legacy commit wrapper. Integrated controller commits wages, refunds, extraction, harvest, inputs, outputs, transfers and buyer receipts in a single atomic ledger transaction under the same settlement ID; invalid operations or duplicate settlement cannot partially pay or produce. All escrow closes. Capacity is still a single-period shared logical reservation; the caller must carry remaining capacity into later batches. No cross-batch workforce scheduler, travel or NS006, individual wealth, climate/yield calibration, or annual market integration yet.

## Reproduction
`node --test engine/tests/sector-production.test.mjs`
Fixture controller/nile-sahara-sector-production-lab.mjs reuses NS005a; synthetic quantities, prices and 95 available person-days. 5 million kcal of opening farm food is explicitly segregated for sale from 195 million resident kcal.

| Sector | Completed lots | Work days | Physical output / shipment | Revenue | Wages | Operating | Cash margin |
|---|---:|---:|---|---:|---:|---:|---:|
| Farm | 4 | 40 | 8,000,000 kcal | 480 | 200 | 80 | 200 |
| Mine | 3 | 30 | 6 ore units | 420 | 180 | 30 | 210 |
| Craft | 1 | 10 | 1 tool (2 material units consumed) | 160 | 50 | 10 | 100 |
| Freight | 3 | 15 | 3,000,000 kcal moved | 270 | 90 | 60 | 120 |
| Total | 11 | 95 | mixed units | 1330 | 520 | 180 | 630 |

Food total rises only by harvest (+8m); workers receive 3m existing food; ore reserve 12→6; tool metal 6→4; no remaining transit or escrow. Of operating goods 120 are consumed and 60 transferred to cargo seller. Full-supply arm 105 person-days/12 lots; zero labor restores all opening balances. Sales-shock arm (farm 2/4 lots sold, mine 1/3, craft 0/1, freight 3/3): wages unchanged 520, revenue 650, unsold buyer refund 680, aggregate cash margin −50, craft alone −60 and one tool retained. A no-accepted-freight arm moves no food and pays no freight wage/cargo purchase. Eight new tests include stale resource, invalid recipe, overflow rollback and duplicate settlement.

## Next
Endogenous opportunity generation from actual local market demand, production technology and seller offers; then integrate worker-day/capacity books with quarterly and annual world without duplicate existing outputs. NS006 route admission, travel time and costs, destination subsistence and return remain separate. No revised 457-tile outcome until these are integrated and tested.
