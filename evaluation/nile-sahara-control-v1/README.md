# Nile–Sahara 457-cell control v1 — pre-NS004

Frozen 20-year control (seed 42), requested before extending the labor system. Source **simulation** revision `4bf0997baee1dc8d8aa5ed64d27f2f0d53df29af` (the subsequent commit adds only this harness, records, test and docs). Uses the unmodified approved `nile-sahara-release-v2.json` and exact `nile-sahara-scope-v2.json`; no opening stock, population, policy, or annual flow is injected. The old 203/216-cell runs have different settings/scope and are not matched controls.

## Reproduce

```sh
node scripts/run-nile-sahara-control.mjs 20 /tmp/nile-control 4bf0997baee1dc8d8aa5ed64d27f2f0d53df29af
cmp evaluation/nile-sahara-control-v1/summary.json /tmp/nile-control/summary.json
cmp evaluation/nile-sahara-control-v1/tile-years.csv /tmp/nile-control/tile-years.csv
node --test engine/tests/nile-sahara-control.test.mjs
```

On the recorded engine this was run twice: exact byte-for-byte equality of both output files and final checkpoint hash. Every annual tick passed annual-state validation, actual tile-level food/transit journal balance, tile population balance (births/deaths/arrivals/departures), and purchasing-power reconciliation. Final portable checkpoint encode/decode matches exactly. No long-term replay guarantee after future engine changes; the source revision, scope/config hashes and final checkpoint hash preserve provenance. The full checkpoint is not attached because the deterministic source and records reproduce it.

`summary.json`: exact settings (including resolved defaults), year 0–20, aggregated per year for all, original Nile component (80), original Sahara component (117), the added area (260). `tile-years.csv`: 9,597 rows, all 457 tiles each year including year 0, exact integer quantities and population flow. Goods are scaled integers (100 = one goods unit); food is kcal; blank flow fields in year 0 are unobserved, not zero. Population is at year end; demand refers to opening/post-migration population as defined by the core. Imports include internal trade, not flows from outside this world.

## Key observations (not historical reconstruction)

| Year | Population | Harvest kcal | Unmet food kcal | Internal imports kcal |
|---:|---:|---:|---:|---:|
|0|45,700|—|—|—|
|1|41,379|4,648,792,501|32,757,353,406|21,611,500|
|5|29,112|3,450,816,415|21,983,126,930|657,337|
|10|19,495|3,193,239,642|13,822,293,394|0|
|15|13,439|3,038,216,220|8,763,498,132|0|
|20|9,649|2,847,769,652|5,647,867,594|0|

Cumulative: demand 363,617,496,000 kcal; unmet 305,870,271,717 kcal; internal imports/exports each 96,506,566 kcal, all in years 1–5; births 2,972; deaths 39,023; internal migration arrivals/departures 260 each (all within original Nile component). Population down 78.9%; 457 tiles still inhabited (not necessarily viable). All 20 years record zero wage offers, service contracts, job-lot postings and textile/road contracts, wage receipts, and worker savings deposits. At year 20 all 14 food-satisfied tiles are in original Nile component, and 443 populated tiles have an unmet food requirement. All 2,981,864,667 kcal of closing food stock are in those 14 Nile-component tiles, while food demand is unmet elsewhere. Closing resident stock is not the quantity actually available for sale.

| Zone | Tiles | Initial population | Year 20 population | Year 20 unmet kcal | Year 20 closing stock kcal |
|---|---:|---:|---:|---:|---:|
|Original Nile component|80|8,000|3,346|794,766,019|2,981,864,667|
|Original Sahara component|117|11,700|2,156|1,577,957,703|0|
|Added area|260|26,000|4,147|3,275,143,872|0|

## Interpretation / limitations

The baseline exposes severe food access and employment failure under the current **provisional developer initialization**, not expected historic population losses. All tiles start with 100 people independently of habitable land, no food stock, one goods unit per tile, no usable ore; bounded rainfall-based river proxy omits real upstream Nile flow. The geographic mesh is contiguous but route capacity, travel and actual purchasing power are not automatically sufficient. Explicit geographical transport links are disabled by the release config; existing adjacency/relay mechanisms apply. Temporary cargo, entrepreneur and owned merchant inventory are disabled in this release v2. Zero employment does not establish that labor markets or merchants are inherently ineffective; no offers or orders arose in this configuration. The remaining stock is neither guaranteed surplus for trade nor a proof of purchasing power; diagnose seller reserve, exchange capacity, buyer affordability and labor availability separately.

Do not tune the control retrospectively. Compare future treatments against identical seed, opening allocation and unchanged policies unless explicitly named (e.g. new labor subsystem). Additional water, habitat and starting population scenarios belong in separately named matched arms. Do not replace the four-region fixture; NS004–008 still proceed there first.
