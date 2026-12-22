# Nile–Sahara: NS001 / NS003 labor baseline

Source revision inspected: e64563f (existing global engine; no replacement of its annual model).
All values are provisional synthetic experiment inputs, not observations of Nile/Sahara geography.

## NS001 inventory

| Existing source | Verified implementation and evidence | Missing for local release |
|---|---|---|
| prototype-core / annual-tile-agriculture / prototype-household-economy / prototype-productive-labor | Annual farm, extraction, local household labor budget; conservative crop labor release; food and goods ledger | Dedicated financed seasonal farm and mine orders with actual output attributed to hired workers; shared person-days rather than full-year headcount |
| prototype-quarterly-work / prototype-worker-market | Adjacent, same-owner, funded 90-day service contracts; competitive offers; wages transfer directly to home goods account; peak quarterly away headcount reserved annually; savings net of food and goods use | Explicit journey, destination stay, travel days/cost, attributed rations, return and remittance; multi-hop hiring; worker-level ownership |
| prototype-job-lots | Funded textile home processing (wool + dye) and public road construction; physical inputs, buyer cash and labor checked | Home processing is not relocation; job offers not all cleared in one competitive queue |
| prototype-tool-economy / prototype-facility-economy / prototype-tool-preorders / prototype-merchant-facilities | Real extracted ore, smelting, smithing, wear, repairs, funded tool purchases and facility expansion; integrated annual tests | Mining and smithing still use local annual workers; distinct ore-to-remote-smith chain and payroll are not established by this baseline |
| prototype-temporary-cargo / prototype-entrepreneur | Paid temporary cargo work and worker savings financed cargo entrepreneurship; integrated annual tests | Passenger travel not unified with cargo; entrepreneurship outside transport not established |
| prototype-migration | Permanent population moves in annual state; route and conditions constrain moves | Not temporary seasonal residency |
| prototype-habitable-area | Standalone provisional natural/developed habitable-area calculations | Not integrated; Phase 2 |
| prototype-merchant-remote-observation | Non-mutating opening remote inventory preview | Real annual remote sale integration is Phase 4 |

Source reuse: the four-region baseline (now in controller/nile-sahara-labor-lab.mjs, Node-only) extends the synthetic settings, geography builder, snapshot and physical food journal audit from controller/economics-lab.mjs (Integrated 259/266). Scenario initialization, annual advancement, validation and checkpoint codec are unchanged. Mine placement and facility initialization reuse the controlled tool/facility fixtures in engine/tests/prototype-tool-economy.test.mjs and prototype-job-lots.test.mjs. No external population, food or goods are injected after initialization.

## NS003 reproducible four-region reference

Run: `node scripts/test-nile-sahara-labor.mjs 5` (seed 42, optional 1–20 annual ticks). Test: `node --test engine/tests/nile-sahara-labor-baseline.test.mjs`.

Closed line: farm — mine — workers — industry. Each has 1,000 km² synthetic area; rain is 1500/0/0/1200 mm respectively. Industry is a mixed agricultural-industrial market, not a food-free city. Mine and smelting/forge are co-located. Initial population 150/30/20/250 (450 total); initial food stocks equal 400/60/60/300 resident-years respectively at 2200 kcal × 360 days, deliberately generous to avoid starving the fixture before jobs can appear. Initial pooled household goods 1000/0/0/1000 (goods scale 100); industry merchant capital 500 goods, 50 wool and 50 dye lots; mine 100 ore reserves, four tool kits and four initial mine slots. Three reciprocal links, 120 million kcal-equivalent provisional capacity per link. No permanent migration or external genesis; no annual injection. No claim these initial quantities are historically accurate.

Two matched arms: no-quarterly (legacy annual jobs only) and existing-quarterly (quarterly service contracts + competitive wages/savings + textile/public job lots). These are **bundled** policies rather than isolated treatment effects. Cargo crews disabled in both arms to isolate this slice, separately tested existing cargo code. Both have the same nonzero initial physical stocks and domestic annual mining/tool economy.

| Year | Population both | Food unmet both (kcal) | Imports both (kcal) | Service person-days (enabled) | Textile lots (enabled) | Actual wage goods (enabled) | Worker supply tile savings (goods) |
|---:|---:|---:|---:|---:|---:|---:|---:|
|1|498|0|24,430,000|0|0|0|0|
|2|534|0|33,790,441|3600|0|89.04|34.55|
|3|569|0|49,194,477|720|13|20.38|28.09|
|4|604|0|53,417,455|0|0|0|19.12|
|5|631|0|58,446,127|516|0|5.92|5.23|

Five years: 20 service contracts, 4,836 service person-days, 13 textile lots (1,170 person-days), 115.34 wage goods, 23.36 ending cohort savings across all tiles. No-quarterly records none of those quarterly contracts or wage/savings accounts. Both run actual mine extraction and tool manufacture. Identical food/population outcomes here do not demonstrate a hunger-reduction effect; the deliberately buffered starting stocks kept both food-secure. Declining worker savings after year two reflect actual withdrawals and lack of fresh earnings, not perpetual wage guarantees. The baseline is an instrument for future matched experiments with food, finance and route constraints.

Tests check identical material opening stocks; closed graph; actual hiring, textile lots, extraction and savings; tile food journal and transit balances; purchasing-power reconciliation; deterministic whole-run repeat; exact checkpoint continuation. Future NS008 needs separate stressed scenarios, and actual farm/mine/industrial seasonal hiring, residence/subsistence/return and remittances. No claims that these now exist.

## Extended 20-year check (same seed and opening)

Both arms first have unmet food in year 7. Cumulative unmet: 106,397,895 kcal without quarterly contracts vs 98,851,076 with the existing quarterly bundle. Year 20 population: 949 vs 952; year 20 unmet: 4,011,743 vs 11,235,028 kcal, including 605,108 vs 8,595,785 kcal at the worker supply tile. Thus the enabled arm reduces cumulative unmet in this one run but worsens the final year, especially at the worker origin. Not an isolated causal estimate or a general finding. This exposes the importance of subsistence and purchasing-power stability. The annual validation and food/goods reconciliation also passed for this longer run.

## Next step

NS002 subsequently selected the approved provisional connected 457-tile area scenario; see NILE-SAHARA-SCOPE.md. Before NS008, NS004–005 must introduce explicitly funded sector labor orders with physical production capacity and a shared person-day budget. NS006 then adds real travel and subsistence accounting. Preserve the existing quarterly service and home-processing behavior as a comparison arm rather than relabeling it as migration.
