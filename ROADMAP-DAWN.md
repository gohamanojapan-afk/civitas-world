# Civitas — Dawn of Civilization

A human-free ecological spin-up precedes the Nile-only human genesis in the approved 457-tile Nile–Sahara scenario. Keep the existing 20-year economic control unchanged. Geographic scope and later economic integration remain governed by ROADMAP-NILE-SAHARA.md.

| Milestone | Status | Scope |
|---|---|---|
| DC001 | Sample implementation verified | Derive tile habitat from actual scenario geography, modern climate, land cover and hydrography; provisional water and vegetation proxies. |
| DC002 | Sample implementation verified | Five terrestrial functional guilds with food, water, reproduction, mortality and predation parameters; not calibrated historical species. |
| DC003 | Sample implementation verified | Quarterly grass, browse and forb growth and shared herbivore resource competition. |
| DC004 | Sample implementation verified | Shared prey demand, low-density encounter limitation, integer kills, bounded edible mass, births, natural and resource-stress mortality. |
| DC004b/c | Sample implementation verified | Partition actual tile forage footprint into river/lake margin, rain-fed and inactive residual; local water, forage, population and density/territory calculations. Five matched 300-year controls plus explicit 0.1% hypothetical oasis sensitivity; no mapped oasis claim. |
| DC005a–c | Prototype verified | Simultaneous within/adjacent-patch residence movement, predator temporary prey requests, avoidance and exact conservation; no external dispersal, herbivore temporary visits or detailed routes. |
| DC006 | Full-scope diagnostic verified | 457 tiles × 300 years, A–D matched seed plus independent D seed; lion-type extinct in all arms, not biologically calibrated. Frozen sample/economic controls preserved. |
| DC007 | Prototype data/observer implemented | Annual totals, 25-year map frames, exact ecology checkpoint/resume, six layers and browser controls; interactive CI pending. Biological calibration and climate trend remain open. |
| DC008 | Provisional genesis verified | Add one 100-person aggregate founder tribe at known Nile-valley river patch after 300-year D state, unchanged natural state, no human years or fabricated stock. |
| DC009a–d | Next | Hunting/gathering/fishing, actual predator encounters, guard labor and defenses/public costs, expeditions/return, settlement and population dynamics. |
| DC010a–c | Open | Capture, domestication, husbandry, ownership, trade and livestock defense. |

Reproduce the sample experiment: `node scripts/run-dawn-ecology-samples.mjs`.
Evidence, assumptions and limitations: [evaluation/dawn-ecology-samples-v1/README.md](evaluation/dawn-ecology-samples-v1/README.md).
Localized comparison: [evaluation/dawn-habitat-patches-v1/README.md](evaluation/dawn-habitat-patches-v1/README.md); reproduce with `node scripts/run-dawn-habitat-patches.mjs`. Closed-patch headcounts are not final initial conditions.
Landscape evidence: [evaluation/dawn-landscape-v1/README.md](evaluation/dawn-landscape-v1/README.md); observer [prototype/dawn.html](prototype/dawn.html). No human economic integration or validated carrying capacity yet; large carnivore calibration remains open.
