# NS005a — shared worker-day matching and conditional payroll
Status: isolated controller experiment, not active in annual simulation. NS004 annual sector request generation remains open. The 457-tile control is untouched.

## Model and controller
The pure model engine/src/models/worker-day-budget.mjs computes available worker-days = workers × period days − existing committed days; whole lots cannot exceed remaining days. It follows the domestic-duty protection and shared quarterly labor concept in controller/prototype-quarterly-work.mjs and competitive wage preferences in controller/prototype-worker-market.mjs. The controller prototype-sector-labor.mjs uses the funded order escrow from NS004a and validates recorded deposits, current resources and cohort population. The provisional quarter cap is 90 days per worker; the fixture uses 10 days per worker. A region has one aggregate cohort, a distinct real pay account, an admission list of sites and sectors, and a minimum acceptable daily wage. No hidden travel is simulated.

Jobs are considered by highest offered daily wage, stable ID on ties; within an order, local admitted cohorts are preferred. All sectors share each cohort's residual days, and no cohort can be counted twice in one batch. Whole lots are filled by cohort-level days, not individual shift rosters. This is a greedy clearing rule, not a globally optimized allocation or a dynamically negotiated wage. Self-payment is excluded. The planned contracts do not transfer wages.

At period close the trusted controller supplies completed whole lots for each contract. In this isolated fixture completion is synthetic, NOT observed production. Each completed lot's wage is transferred from employer escrow to its cohort account; unused employer and buyer deposits are refunded. Only completed lots' non-wage allowance and purchase escrow remain held for later production/delivery reconciliation; retained physical claims are reported, not consumed. No sales, extraction, harvest, shipment, realized employer profits, or individual savings are booked. Ledger journal rejects repeat settlement and stale funding/resources. The trusted caller must use the same posting and cohort inputs between matching and settlement; external authorization, matching persistence, multiple concurrent posting batches, cross-batch labor budgets, partial-day failed work, real completion evidence, travel/subsistence costs and in-kind compensation remain open.

## Reproduce
`node --test engine/tests/sector-labor.test.mjs`
Fixture: controller/nile-sahara-sector-labor-lab.mjs. Same four-region NS004a posting; synthetic wages in scaled goods. Labor supply is constrained to 95 days after protecting 35 committed days (130 total).

| Sector | Funded days | Matched / synthetic completed days | Wage paid |
|---|---:|---:|---:|
| Farm | 40 | 40 | 200 |
| Mine | 30 | 30 | 180 |
| Craft | 20 | 10 | 50 |
| Transport | 15 | 15 | 90 |
| Total | 105 | 95 | 520 |

11 lots completed of 12; cancelled craft lot refunds employer 60 and buyer 160, leaves 180 operating goods and 1330 purchase goods reserved. Full-supply arm: 105 days, 12 lots, wages 570. Zero completion arm: all funds restored, no wages. Worker accounts receive farm 150, labor-source 280, industry 90. All industrial-stock transfers conserve total goods; physical stocks and population remain identical. Tests also verify admission, reservation wages, duplicate cohorts, stale evidence, and no repeat settlement.

Next: connect actual sector opportunity generation, shared cross-batch and quarterly production completion evidence; settle actual output, buyer delivery and remaining escrow. NS006 later accounts for travel, subsistence, return/remittances.
