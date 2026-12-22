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

## Revised implementation sequence (40 units; 38 prioritized, 2 deferred)

One unit per development iteration: implement, test, run a scoped experiment, update checkpoint, commit and verify Pages deployment. Preserve prior controls. Coefficients remain provisional; natural security demand should emerge from actual losses and willingness to pay, not scripted occupations. A unit can be split if validation exceeds the available budget.

### A — Nature and diagnostics

| Unit | Status | Acceptance scope |
|---|---|---|
| DC008b | Verified (DC008b) | Lion extinction diagnostics, mortality split and unchanged baseline replay |
| DC008c | Verified (DC008c) | Lion parameter sensitivity; no forced survival |
| DC008d | Verified (CI 51038016284; Pages 51038012801); integrated genesis verified | Aquatic resources and fish reproduction |
| DC008e | Deferred | Crocodile and hippopotamus guilds |
| DC008f | Deferred | Snake and hyena guilds and tests |
| DC008g | Verified (CI 51031157149) | 457 tiles × 300 years, five existing guilds, approved lion quarterly natural mortality 1.5% |
| DC008h | Verified (browser 51033429164; Pages 51033427307) | Map, nature checkpoint and Nile genesis refresh |

### B — First human settlements

| Unit | Status | Acceptance scope |
|---|---|---|
| DC009a | Verified (CI 51034392815; Pages 51034389554) | Human food/water requirements and labor hours |
| DC009b | Harvest CI and Pages verified; full numerical CI pending | Local hunting and gathering with actual resource debit; fishing added through restored DC008d |
| DC009c | Dedicated CI and Pages verified | Food storage, consumption and spoilage |
| DC009d | Dedicated CI, ecology, browser and Pages verified | Wildlife encounters and injuries/deaths |
| DC009e | Implemented; CI pending | Guard labor, protective infrastructure and communal costs/benefits |
| DC009f | Open | Human births, deaths and demography |
| DC009g | Open | Exploration and resource knowledge |
| DC009h | Dedicated, numerical, ecology CI and Pages verified; browser pending | Expeditions, transport and return |
| DC009h-2 | Dedicated, harvest, expedition, ecology, browser and Pages verified | Carcass disassembly, meat and nonfood materials, mass and cargo conservation |
| DC009h-3 | All CI and Pages verified | On-site processing, drying, weight reduction, processing facilities and labor |
| DC009h-4 | All CI and Pages verified | Bone/antler and leather goods, tools, productivity and wear |
| DC009h-5 | All CI and Pages verified | Processing vs raw transport, opportunity costs and specialization |
| DC009h-6 | Implemented; CI pending | Continuous equipment capital, incremental investment, maintenance, depreciation and comparison |
| DC009i | Open | New settlements, tribal fission and migration |
| DC009j | Open | 100-year integrated human experiment and visualization |

### C — Production and exchange

| Unit | Status | Acceptance scope |
|---|---|---|
| DC010a | Open | Cultivation and agriculture |
| DC010b | Open | Wild animal capture and domestication |
| DC010c | Open | Pastoralism, animal breeding and feed |
| DC010d | Open | Households and ownership |
| DC010e | Open | Surplus, storage and wealth |
| DC010f | Open | Barter and trade |
| DC010g | Open | Paid labor, wages and savings |
| DC010h | Open | Integrated agriculture and pastoralism test |

### D — Security and institutions

| Unit | Status | Acceptance scope |
|---|---|---|
| DC011a | Open | Scarcity, poverty, inequality and grievance |
| DC011b | Open | Legal and nonlegal resource acquisition choices (abstract) |
| DC011c | Open | Theft and looting as conserved property transfer |
| DC011d | Open | Collective theft and food riots (aggregate) |
| DC011e | Open | Willingness to pay for protection |
| DC011f | Open | Guard hiring and compensation |
| DC011g | Open | Contributions, taxation and public services |
| DC011h | Open | Police, soldiers and commanders |
| DC011i | Open | Armed-group autonomy, abuse and dissolution |
| DC011j | Open | Integrated economy and security experiment |


Reproduce the sample experiment: `node scripts/run-dawn-ecology-samples.mjs`.
Evidence, assumptions and limitations: [evaluation/dawn-ecology-samples-v1/README.md](evaluation/dawn-ecology-samples-v1/README.md).
Localized comparison: [evaluation/dawn-habitat-patches-v1/README.md](evaluation/dawn-habitat-patches-v1/README.md); reproduce with `node scripts/run-dawn-habitat-patches.mjs`. Closed-patch headcounts are not final initial conditions.
Landscape evidence: [evaluation/dawn-landscape-v1/README.md](evaluation/dawn-landscape-v1/README.md); observer [prototype/dawn.html](prototype/dawn.html). No human economic integration or validated carrying capacity yet; large carnivore calibration remains open.

DC008b: [lion extinction diagnostics and replay](evaluation/dawn-lion-diagnostics-v1/README.md); reproduce with `node scripts/run-dawn-lion-diagnostics.mjs`. DC008c is complete; user prioritizes DC008g.

DC008c: [lion parameter sensitivity, 22 matched runs](evaluation/dawn-lion-sensitivity-v1/README.md); reproduce with `node scripts/run-dawn-lion-sensitivity.mjs`. No canonical parameter or genesis changes.

## Deferred extensions (user decision)
DC008d restored for fishing. DC008e–f: crocodile/hippopotamus, snake/hyena and additional predators deferred, not cancelled. Revisit when ecological or gameplay needs justify them. Adopt lion natural mortality 0.015 per quarter for the new Dawn scenario, preserving the historical 0.03 control. This is provisional, not empirical calibration.

Future live wildlife economy: capture with actual wild-stock depletion, live transport with feed/water and mortality, ownership and sale as live goods, arena demand (abstract), zoo establishment and operation with enclosure, staffing, welfare, maintenance and visitor revenue. No implementation yet; distinguish captive from wild stocks and avoid double counting. Link to DC010b and later trade/enterprise milestones.

DC009f: population settlement implemented; CI pending. DC009e dedicated CI and Pages verified.

DC009g: exploration and private knowledge implemented; CI pending. DC009f dedicated CI and Pages verified.

DC009h: expedition transaction implemented; CI pending. DC009g dedicated CI and Pages verified.
