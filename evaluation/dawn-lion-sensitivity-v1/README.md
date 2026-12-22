# DC008c — Lion-type parameter sensitivity

Reproduce: `node scripts/run-dawn-lion-sensitivity.mjs`. Reuses the DC006 landscape engine and DC008b observation-only diagnostics. Closed landscape, 457 tiles / 455 active patches, arm D, 300 years at quarterly steps, matched seeds 42 and 137. All 22 runs have identical opening stocks and geography (641 lion-type residents); each contrast changes one parameter from DC006 defaults **after** initialization, with the same keyed random draws. Parameter overrides are recorded in experimental checkpoints and survive save/resume; canonical Nile genesis rejects experimental states. No frozen control or default parameter is replaced.

The factor levels are exploratory, not confidence bounds or empirical lion calibration: territory 15/30/60 km² per surviving lion, birth 3.25/6.5/9.75% per quarter, natural death 1.5/3/4.5% per quarter, food 90/180/270 kg per lion per quarter, minimum survivors 1/2/3 in the same patch. Minimum 1 deliberately removes the singleton reproduction prohibition as a **nonbiological mathematical counterfactual**; never intended for adoption. Stress and water tolerance remain fixed; no interaction grid.

## Results
Numbers in surviving cells are the year-300 headcounts; otherwise the first completed year with zero residents.

| One-factor contrast | Seed 42 | Seed 137 |
|---|---|---|
| Baseline | extinct y213 | extinct y245 |
| Territory 15 km² | 33 | 9 |
| Territory 60 km² | extinct y83 | extinct y96 |
| Birth 3.25% | extinct y75 | extinct y92 |
| Birth 9.75% | 17 | extinct y255 |
| Natural death 1.5% | 31 | 30 |
| Natural death 4.5% | extinct y51 | extinct y91 |
| Food 90 kg | extinct y213 | extinct y245 |
| Food 270 kg | extinct y213 | extinct y245 |
| Minimum survivors 1 | extinct y253 | extinct y251 |
| Minimum survivors 3 | extinct y64 | extinct y107 |

Both seeds retain lions at year 300 when territory is halved or natural mortality halved; the high birth setting retains lions only in seed 42. Last 100 annual observations: territory 15 gives means 37.68 and 14.26 (occupied patches at year 300: 3 and 1), death 1.5% gives 47.40 and 45.39 (5 and 4 patches). A remaining small population is not a demonstrated indefinitely sustainable equilibrium. Both food contrasts have the same extinction quarter as the matched baseline, but population/prey trajectories and births/stress deaths differ. The singleton counterfactual delays extinction but does not prevent it. The DC008b inference that territory suppresses births is supported by perturbation, alongside substantial natural-mortality sensitivity. No historical claims follow. Two seeds cannot estimate extinction probabilities; interactions, sexes/ages, water tolerance, resource-stress parameters, geographical/historical calibration remain open. Do not select parameters merely to preserve lions; leave the canonical D genesis unchanged until expanded ecology review.

## Evidence

- `summary.json`: complete factor values, exact extinction quarter or null, population, last 100 annual endpoints (years 201–300 inclusive) mean/min/max, final occupied patches, demographic flow counts, exposure-weighted food and territory metrics, all five final guilds, SHA-256 of annual datasets.
- `seed-42.json`, `seed-137.json`: columns plus 301 annual rows per case (including year 0), all five guild totals and lion occupied-patch counts.
- The runner checks frozen DC006 and DC008b file hashes and both baseline annual populations, map frames, totals, last100 and diagnostic totals. Seed 42 also exactly reproduces the canonical nature and genesis checkpoint. The shared landscape kernel enforces accounting each quarter; tests cover override validation, matched initialization, no global mutation, resume, singleton boundary, no resurrection and persisted evidence.
- No new species, UI, parameter calibration or human integration in this unit. Next: DC008d aquatic resources and fish reproduction.
