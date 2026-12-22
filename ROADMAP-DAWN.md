# Civitas — Dawn of Civilization

A human-free ecological spin-up precedes the Nile-only human genesis in the approved 457-tile Nile–Sahara scenario. Keep the existing 20-year economic control unchanged. Geographic scope and later economic integration remain governed by ROADMAP-NILE-SAHARA.md.

| Milestone | Status | Scope |
|---|---|---|
| DC001 | Sample implementation verified | Derive tile habitat from actual scenario geography, modern climate, land cover and hydrography; provisional water and vegetation proxies. |
| DC002 | Sample implementation verified | Five terrestrial functional guilds with food, water, reproduction, mortality and predation parameters; not calibrated historical species. |
| DC003 | Sample implementation verified | Quarterly grass, browse and forb growth and shared herbivore resource competition. |
| DC004 | Sample implementation verified | Shared prey demand, low-density encounter limitation, integer kills, bounded edible mass, births, natural and resource-stress mortality. |
| DC004b/c | Sample implementation verified | Partition actual tile forage footprint into river/lake margin, rain-fed and inactive residual; local water, forage, population and density/territory calculations. Five matched 300-year controls plus explicit 0.1% hypothetical oasis sensitivity; no mapped oasis claim. |
| DC005 | Next | Within-tile patch and adjacent-tile migration, accessible predator ranges and seasonal movement, conserved individuals, traversability and food/water gradients; rescue and recolonization only through actual movements. |
| DC006 | Partial, local diagnostic only | 100–300 year landscape spin-up; tested closed five-tile samples for 300 years at three opening densities. Full 457-tile runs with multiple independent seeds and convergence diagnostics remain. |
| DC007 and later | Open | Calibrate habitat/species and interannual climate variability; save validated ecological state; initialize humans only in Nile fertile habitat, then integrate hunting, domestication and settlement with ecology. |

Reproduce the sample experiment: `node scripts/run-dawn-ecology-samples.mjs`.
Evidence, assumptions and limitations: [evaluation/dawn-ecology-samples-v1/README.md](evaluation/dawn-ecology-samples-v1/README.md).
Localized comparison: [evaluation/dawn-habitat-patches-v1/README.md](evaluation/dawn-habitat-patches-v1/README.md); reproduce with `node scripts/run-dawn-habitat-patches.mjs`. Closed-patch headcounts are not final initial conditions.
No annual economic or browser integration yet. The full landscape population is not inferred from these samples.
