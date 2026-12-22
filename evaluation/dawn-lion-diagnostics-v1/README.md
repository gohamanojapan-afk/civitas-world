# DC008b — Lion-type extinction diagnostics

Reproduce: `node scripts/run-dawn-lion-diagnostics.mjs`. Uses the exact frozen 457-tile, 455-patch DC006–008 landscape, its guild parameters and keyed RNG. The optional observation hook collects actual quarterly demographic terms without modifying parameters, population updates, draws, time steps or geography. Each of A, B, C, D and D137 replays all 300 years; the runner verifies original file hashes and exact equality of annual counts, 25-year map frames, totals and last100 metrics for all guilds. D additionally verifies the exact final nature checkpoint and genesis. No original evidence file is rewritten.

## Results

| Arm | Seed | Initial | Births | Natural deaths | Resource-stress deaths | Movement deaths | Extinction (quarter / year) |
|---|---:|---:|---:|---:|---:|---:|---|
| A | 42 | 641 | 377 | 984 | 34 | 0 | 482 / 121 |
| B | 42 | 641 | 391 | 996 | 36 | 0 | 482 / 121 |
| C | 42 | 641 | 305 | 835 | 111 | 0 | 849 / 213 |
| D | 42 | 641 | 303 | 832 | 112 | 0 | 849 / 213 |
| D137 | 137 | 641 | 549 | 1050 | 140 | 0 | 977 / 245 |

D: 28,432 lion-individual-quarters after movement; food satisfaction 94.1%, water suitability 99.2%, thermal suitability 100%, territory factor 21.8%, all exposure-weighted. First year food satisfaction 99.4%, territory factor 0.53%, births 3, deaths 80. The unchanged formula applies natural death at 3%/quarter, stress death at 32% times squared unmet combined food/fitness, and birth at 6.5%/quarter times food, fitness and territory factor, with no birth when fewer than two survivors remain. Territory factor uses shared effective foraging area and fitness, with 30 km² per surviving lion. These are not historical calibration values.

D potential births before territory and singleton restrictions: 1668.65; territory suppresses 1342.49 expected births, singleton rule suppresses another 17.62, leaving 308.55 expected births (303 realized). These are **conditional arithmetic diagnostics on the actual trajectory**, not births that would necessarily occur in a rerun with different parameters. Food/water/thermal and territory are not independent causal variables. Natural deaths dominate actual death counts; even when food is abundant early, the birth restriction is severe. The initially crowded model population shrinks from 641 in 27 patches to 56 in 17 patches by year 25, 13 in three mutually isolated occupied patches by year 50, and seven in one patch at year 100. At year 212 only one remains; the final death is natural. D137 has a different extinction time. Habitat fragmentation and the singleton rule may contribute but their causal effect has not been isolated. DC008c will test sensitivity instead of forcing survival.

## Data dictionary

`summary.json`: initial occupancy, totals, extinction quarter (1-based completed quarter), last transition while opening population was positive, replay checks and SHA-256 hashes. Five individual arm files use `columns` plus numeric `rows` (one row per completed year, 300 rows).
- `population`, `occupiedPatches`, `singletonPatches` (one resident), `components`, `largestComponent` (patch count), `isolatedPatches` (one-patch components): year-end resident occupancy of the reciprocal patch graph, not a measure of actual mating distance or future movement potential.
- `exposure`: sum of post-movement opening residents per quarter. `naturalDeaths`, `stressDeaths`, `moveDeaths`, `births`, `moves`: annual realized flow counts.
- `fedExposure`, `fitExposure`, `waterExposure`, `thermalExposure`, `rangeExposure`, `territoryExposure`: sum of the corresponding per-patch value multiplied by its post-movement opening headcount. Divide by exposure for a population-weighted mean; when exposure is zero, the mean is undefined, not zero. Range is effective foraging area km² of a residential patch's group, not per-lion area.
- `potentialBirths`: expected births after deaths with feed and fitness but before territory or singleton restriction. `territoryBirthLoss`: potential × (1 − territory factor); `singletonBirthLoss`: remaining potential × territory factor when exactly one survivor. Partition is ordered to avoid double counting. `singletonSurvivorQuarters`: number of patch-quarters with one survivor after deaths, before births.
- The stored `last` entry describes the closing occupancy of the last quarter with a positive opening population; `lastOccupiedBefore` is its opening headcount.

No new UI, aquatic guilds, human dynamics, parameter changes or sensitivity reruns in DC008b.
