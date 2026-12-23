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

## Revised implementation sequence (56 units; 54 prioritized, 2 deferred)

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
| DC009e | Dedicated CI and Pages verified (see history below) | Guard labor, protective infrastructure and communal costs/benefits |
| DC009f | Dedicated CI and Pages verified (see history below) | Human births, deaths and demography |
| DC009g | Dedicated CI and Pages verified (see history below) | Exploration and resource knowledge |
| DC009h | Dedicated, numerical, ecology CI and Pages verified; browser pending | Expeditions, transport and return |
| DC009h-2 | Dedicated, harvest, expedition, ecology, browser and Pages verified | Carcass disassembly, meat and nonfood materials, mass and cargo conservation |
| DC009h-3 | All CI and Pages verified | On-site processing, drying, weight reduction, processing facilities and labor |
| DC009h-4 | All CI and Pages verified | Bone/antler and leather goods, tools, productivity and wear |
| DC009h-5 | All CI and Pages verified | Processing vs raw transport, opportunity costs and specialization |
| DC009h-6 | Six push workflows verified; Pages unconfirmed | Continuous equipment capital, incremental investment, maintenance, depreciation and comparison |
| DC009h-7a | Core audit complete; integration adapter gates retained | Continuous quantities, normalized units and equilibrium-first validation |
| DC009h-7b | Numerical and browser CI verified; Pages unconfirmed | Unit contracts and continuous numerical primitives |
| DC009h-7c | Numerical and browser CI verified; Pages unconfirmed | Parameter registry and reproducible experiment harness |
| DC009h-7d | 7d-1 CI verified; 7d-2 seasonal and mixed forage prototypes implemented; calibration open | Single-region vegetation, soil, herbivore and predator tests |
| DC009h-7e | Open | Single-region human population and subsistence equilibrium |
| DC009h-7f | Open | Labor, production, storage and capital experiments |
| DC009h-7g | Open | Multi-region seasonal movement and transport |
| DC009h-7h | Open | Sensitivity, external observations and disturbance response |
| DC009h-7i | Open | Integrate validated models without replacing frozen controls |
| DC009h-7j | Open | Matched 100/1000-year comparisons and conservation |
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

## DC009h-7 — Equilibrium-first Parameter Lab

Design baseline: pre-intensive human societies may coexist sustainably with their ecosystems. This is a testable reference scenario, not a claim that all prehistoric societies were sustainable. Population is an outcome, never a target. Healthy desert is not degraded grassland: separate climate-dependent potential capacity from relative ecological condition. Zero local residence and seasonal multi-region cycles are valid. Do not force survival, prosperity, or environmental collapse. Keep technology-driven changes endogenous.

Internal aggregate quantities use continuous nonnegative values; integer display is observational only. Population unit is not yet a person count; food unit is annual baseline subsistence for one population unit. Calibrate physical conversions jointly, preserving mass, energy and nutritional distinctions. Discrete IDs, time indices and named agents remain discrete. Preserve legacy controls and version new schemas.

Scoped audit (not exhaustive): engine/src/models/numeric.mjs count rejects fractional quantities; retain for indices but migrate aggregate callers deliberately. engine/src/models/ecosystem.mjs replenishment and resource sharing already continuous; integerExpectation and populationAfterEcology enforce integer animal flows. controller/dawn-ecology.mjs floors initial animals, rounds kills/births/deaths, gates births at two survivors, uses absolute density denominators and provisional habitat coefficients. Audit scale-dependent thresholds before migration. engine/src/models/dawn-capital.mjs already permits fractional capital and resource-limited investment; preserve this behavior. Remaining human, patch, logistics and production callers require systematic inventory before conversion.

For each coefficient or interacting group: isolate one region or minimal connected regions; record units, range, evidence, dependencies and uncertainty; test fixed forcing, multiple initial states, seasonal cycles, shocks, timestep refinement and conservation ledgers; compare with independent observations where available. Distinguish numerical verification from empirical calibration. Allow extinction, non-equilibrium and alternative attractors when justified. Do not tune solely for human persistence. Gate integration on documented results; run matched 100/1000-year tests. Existing 300-year ecology and economic controls remain unchanged.

DC009h-6 source 880c069a3d2d168a9c59956bd528abff7cc044a0: six successful push workflows (51052862536, 51052862485, 51052862547, 51052862532, 51052862483, 51052862558); Pages not independently confirmed.

DC009h-7a core audit: [migration inventory and coefficient values](evaluation/dawn-parameter-lab-v1/README.md). Remaining adapters must be audited before migration; no engine changes in this step.

DC009h-7a: core design audit complete for isolated primitive development; full save/load and remaining integration adapters remain explicit gates. Supplemental inventory includes fish, movement, wildlife risk, labor and checkpoint contracts. Next DC009h-7b. No runtime changes or new CI evidence.

DC009h-7b: isolated engine/src/models/dawn-aggregate.mjs and engine/tests/dawn-aggregate.test.mjs. PU/FU/LU conversion, fractional population and transfers, interval loss, relative ledger checks and JSON split-run tests. Physical conversion examples are provisional, not calibration. Full checkpoint adapters, coupled scale invariance and Pages remain unverified. Test commit b816118edc08b86ea2201854b7c4761b5f76c2f8; numerical CI 51061805636 and browser CI 51061805617 in progress.

DC009h-7c: detached deterministic registry/harness with six illustrative vegetation parameters, validated overrides, annual history, forcing, sweeps and tail diagnostics. Analytic relaxation smoke tests only; full coefficient inventory, empirical evidence, calibration history, seasonal diagnostics and conservation integration remain future gates. Test commit 5695703e9f1acb377acd5e0b8794dc70e4669aac. DC009h-7b numerical and browser CI succeeded (51061805636, 51061805617).

DC009h-7d-1: climate-relative vegetation and soil kernel, bounded split subflows, four illustrative capacities (10/40/100/180). Independent Python reproduction of equations: 300y initial (.8,1) -> (.9999999925,.9999999933); (.1,.1) -> (.194672,.195924); seasonal moisture and pressure .02 at 100y 48 vs 192 steps/year -> (.902751,.983670) vs (.902984,.983750). Not empirical validation; capacity-only regional differentiation and annual snapshots cannot establish seasonal stability. Next verify CI and investigate alternative attractors before herbivores. Test commit edc6c66e19eb35f7a03980d7e4828c01a2210643.

7d-2 fixed-forcing equilibrium analysis and reproducible sweep recorded; default gamma=.005 is a saddle-node threshold, not a robust low stable equilibrium. 7d-1 numerical/browser CI passed (51065300818,51065300786); 7c both passed (51063891447,51063891438). Next seasonal diagnostics and coefficient evidence before herbivores. Pages unconfirmed.

7d-2b seasonal live/dead forage prototype and tests implemented (7490ab87d29e5ebbadefcdd07bd87ca4f4208fc2); Sahel literature comparison and Python reproduction recorded. Independent seasonal fit, woody vegetation, Nile/desert calibration and soil coupling remain open. No legacy changes.

7d-2c mixed forage kernel and tests committed; independent Python reproduction confirms bounded seasonal stocks and biomass ledger. Independent observations and soil coupling remain gates. Next verify CI and compare seasonal field data before herbivores.

7d-2d isolated nitrogen-limited grass/litter/mineral cycle implemented and independently reproduced in Python; mixed forage and slow soil coupling, empirical calibration and CI remain open. Test commit 1f7abf45ca79d49f8fdbe62bc8673ec2867a4938.

7d-2e shared nitrogen plant prototype implemented; Python reproduction recorded. Edible grass litter separation, endogenous soil feedback and empirical calibration remain open. Test commit a15a72498b44613e050df34c80d38b4e9accb1a8. Next restore edible litter and verify CI before herbivore coupling.

7d-3a detached herbivore intake, nutrition-dependent demography and nitrogen return kernel committed. Tests added; CI pending. Integrated edible litter separation and waste mineralization remain prerequisites for coupled seasonal experiments. Parameters illustrative, no energy or animal mass ledger yet.

7d-3b edible grass litter separation, bounded intake redistribution and coupled waste nitrogen mineralization committed; 100-year ledger test ae675b5c028d9b51b427dd8656c809f0f1f0b146. Execution and matched 100/1000-year density/refinement experiments pending. Legacy engine unchanged; empirical calibration and endogenous soil feedback open.

7d-3c independent Node matched-density experiment executed: all positive initial densities approach zero at both resolutions. Diagnose low-density invasion and seasonal diet/energy before predator coupling. No coefficient tuning; repository script and CI pending verification.

7d-3d opt-in quality-first feeding with density access implemented; actual JS isolate invasion experiment demonstrates positive 1000-year persistence at K0/10/50, baseline declines. Seasonal minima, initial density sensitivity, energy and empirical calibration remain open before predators.

7d-3e matched mature initial densities converge under K10; five-year drought recovery demonstrated by year1000; K100 near-boundary timestep sensitivity remains. Next energy budget and boundary refinement before predators. No coefficient changes.

7d-3f opt-in energy budget and reserve experiment implemented; 300-year comparisons and energy/N ledgers verified in JS isolate. Native CI and empirical calibration pending. Next survival boundary refinement and predator coupling design.

7d-3g low-density growth boundary explored across 45 climate/maintenance/reserve/resolution combinations; 192-to-768 threshold differences below .2%. No runtime changes. Next 7d-4 isolated predator coupling; empirical calibration and finite-density boundary checks remain open.

7d-4a detached predator coupling implemented; 1000-year runs show positive predator density and trophic cascade under tested parameters, but large oscillations and finite-window timestep sensitivity remain. Next cycle analysis and carcass energy design; no production integration.

7d-4b long-window cycle analysis executed; 52–67-year peak intervals at finest resolution, period differences under 1% between 192 and 768 steps/year, predator mean differences remain up to 4.61%. Next carcass energy and scavenging; initial-density and finite-area persistence gates remain open.

7d-4b-2 optional predator interference, type III response and hunting energy cap implemented and compared; interference alone strongly reduces oscillations in tested setting. Hunting cap alone worsens oscillations. Next parameter sweep and environmental robustness before carcass expansion; no production integration.

7d-4b-3 climate sweep: tested interference >=20 reduces oscillations in three seasonal climates; 30 recovers long-window mean after five dry years. Dry climate at 20 shows low prey regime; refine transition and initial conditions before selecting coefficients. No runtime changes.

7d-4b-4 bidirectional dry-climate continuation shows persistent history-dependent branches at interference 26–35 at both 48 and 192 steps/year. Upper transition not located; investigate resource allocation, perturbation stability and matched drought controls before calibration or carcass expansion.

7d-4b-5 branch budgets and upper continuation executed. Dry grass/waste nitrogen differ, wood nitrogen identical; upper transition bracket 40–45, lower 24–26. Five-year drought switches low branch to high in tested run. Next causal ablation of plant gap growth and waste recycling, matched perturbation controls and timestep refinement before carcass expansion.

7d-4b-6 experimental grass growth and waste recycling ablation: seeded/logistic alternatives remove observed branch separation in tested setting, slow waste recycling removes high branch; seeded predator result strongly timestep-sensitive. No production changes. Next explicit plant regeneration reserve and productivity-matched plant-only validation before trophic integration.

7d-4b-7 detached root/seed regeneration prototype implemented; 4/6-month wet seasons recover after five-year drought, 2-month case declines even before drought. Next calibration and matched controls, harvest and timestep checks before trophic integration.

7d-4b-8 trait sweep and harvest/recycling controls executed; dry climate persistence depends on allocation and growth, moderate export can impair recovery more than extreme demand. Next quantify cumulative export, delayed recycling and matched drought/productivity controls before trophic integration.

7d-4b-9 cumulative export, delayed recycling and matched drought recovery executed. Next productivity matching and detached trophic integration; empirical calibration and finite-area persistence remain open.

7d-4b-10 detached grass-only regeneration/herbivore coupling implemented and compared to legacy. Plant-only shoot production matched to 91%, not exact. Next predator coupling and tests, climate and edible supply sensitivity before carcass expansion.

7d-4b-11 detached regeneration predator coupling executed; stable tail coexistence across tested competition and initial densities. Next matched grass-only legacy predator control and continuation/drought checks before carcass expansion.

7d-4b-12 matched climate/continuation/drought comparison executed. Regeneration alone does not eliminate oscillations; alpha30 provisional reference, severe drought persistence unresolved. Proceed to 7d-4c explicit carcass/scavenger accounting; spatial refuges/migration and empirical calibration remain open.

7d-4c-1 explicit carcass/scavenger prototype implemented and animal energy/N ledgers checked. Scavenger persistence not demonstrated; next invasion growth, carcass budget sensitivity and drought pulse tests.

7d-4c-2 scavenger invasion sensitivity and matched drought pulse executed. Viable provisional specialist under normal climate, transient drought benefit followed by collapse. Next carcass budget and alternative food/spatial access before human subsistence.


## Approved 2026-12-23 — Coupled ecology, soil and climate extension

User-approved direction: retain fixed modern climate as a calibration/control mode (option 1), then use modern observations as initial/reference conditions for a human-free coupled natural spin-up (option 2). This is a hypothetical pre-civilization equilibrium under specified modern geography and external forcing, not a reconstruction of primordial Earth. Do not force convergence to modern climate, a unique attractor, or human survival. Preserve existing 457-tile scope and frozen controls.

The following six additional prioritized units are inserted after DC009h-7d and before DC009h-7e. IDs and subdivision are implementation choices; existing milestones and historical evidence remain unchanged.

| Unit | Status | Acceptance scope |
|---|---|---|
| DC009h-7d-4d | Open | Complete detrital loop: carcass, dung, litter, scavengers, decomposers; resource-dependent processing, bounded mineralization, waste inhibition only with justified mechanisms; mass/N/energy ledgers |
| DC009h-7d-5a | Open | Dynamic soil organic matter, mineral nutrients, erosion, soil depth and water holding; fixed-climate matched controls and timestep refinement |
| DC009h-7d-5b | Open | Detached local land-atmosphere coupling: evapotranspiration, albedo, sensible/latent heat, temperature and atmospheric moisture; fixed forcing switch and water/energy budgets |
| DC009h-7d-5c | Open | Conservative intertile atmospheric moisture transport, precipitation, runoff and boundary fluxes; no double counting of vegetation effects already embedded in observed precipitation |
| DC009h-7d-5d | Open | Human-free coupled spin-up, multiple initial states, seasonal equilibrium/alternative attractors, modern observation comparison with uncertainty; 100/1000-year tests |
| DC009h-7d-5e | Open | Matched fixed/coupled climate five-year drought and recovery, local extinction, migration/refugia, soil degradation and hysteresis; checkpoint and observer integration |

Mandatory regression: retain existing five-year zero-water-supply extreme test with precisely documented forcing semantics; add partial precipitation deficits as distinct experiments. Recovery is not a pass criterion; conservation, numerical stability and defensible mechanisms are. Distinguish precipitation suppression from removal of stored water or external river inflow. Keep external radiation, circulation and boundary water fluxes explicit. Do not add recycled rainfall directly to observed total rainfall without partitioning/calibrating external moisture supply. Soil fertility is derived from stocks and processes, not an arbitrary target score. Energy is dissipated, not recycled as matter.

Current next step remains 7d-4c-3 carcass budget and alternative food/spatial access; then the extension above. Human agriculture, grazing, deforestation, irrigation and settlement subsequently modify the same soil and climate state, not a separate scripted climate system. Existing human prototypes and controls remain intact. Each new unit requires implementation, tests, scoped experiments, checkpoint, CI and Pages verification before claiming completion. No runtime implementation is implied by this roadmap amendment.

7d-4c-3a: two-patch matched spatial-access experiment committed (84f79b36f768939f02436bb8d3f70c243282266e). Compare no movement and two movement rates under normal, local five-year and regional five-year drought at 192/768 steps per year; conserve transferred scavenger biomass and reserves, assert local N/energy ledgers. Equal areas, instantaneous cost-free movement is an optimistic bound, not calibrated migration. Execution, CI, Pages and alternative-food comparison remain pending; do not mark 7d-4c-3 complete.

7d-4c-3b: opt-in plant fallback in detached scavenger kernel (2405ef5545fe331ab4a1611edbdb3bfa4a7750d2), default plantDiet=0 preserves specialist path. Residual intake bounded by diet fraction and actual shoot stock, plant nitrogen debited and returned through animal waste/body, plant energy included in animal ledger. Matched 48-arm spatial/diet/drought script (2a593dffab7e2bf11f35ee0c281a8a5c2d0176d1) records plant consumption, herbivores, shoots, carcass and scavengers. Sequential feeding gives herbivores priority; plant quality and access illustrative. Execution pending: no push runs returned for prior spatial experiment; local clone unavailable. Next execute both experiments, verify default replay, ledgers, timestep and CI before decomposer work. No completion claim.

7d-4c-3b validation: numerical CI 51223748463 and browser CI 51223748515 succeeded for kernel commit. All 48 omnivory arms executed in independent JS isolate using fetched repository modules (imports/exports adapted, assertion shim, summary output). Fine-resolution summary aa4c92ea8f37b1066d66714356f22cd37bee0da9. Max local N residual 1.78e-14, energy 1.14e-13. Regional five-year moisture=0 drought reduces all diets ~94%; year30 specialist ~4.06e-13, diet .25 2.66e-6, .5 .199875, 1 .594272 at 768 steps/year. Local specialist with movement recovers .076064 vs ~zero without. Normal herbivore density 1.86362 vs .678926 at diet 1. Fine/coarse regional outcomes close; local moving omnivore year5 differs substantially (diet .5 .0160 vs .00330), year30 also differs; refine movement and feeding ordering before calibration. Continuous tiny densities are not literal survival; no finite-area extinction threshold. Separate original 18-arm script, exact old-kernel replay, native experiment CI and Pages remain unverified. Next targeted refinement before decomposer integration.

7d-4c-3c: six targeted local-drought moving arms executed at 384/1536 steps/year, summary commit 4b6966fe116b66848f28425a2549bbfb5e312a4d. At 768/1536 steps, year30 drought-patch specialist .0760643/.0760168, diet .5 .327499/.324712, diet 1 .412452/.412089. Year5 diet .5 .003304/.002473 and diet 1 .005983/.004658 remain sensitive. N and energy residuals <=1.78e-14 and 1.14e-13 across prior and new runs. Long-window outcomes close, transient not converged. Symmetric splitting diagnostic attempted but execution tool returned error; no result claimed. Next isolate common initial state and compare symmetric splitting, migration score including alternative food, finite-area extinction. No kernel change, native CI/Pages unverified.

7d-4c-3d: detached diet-aware movement score and symmetric half-step movement comparison implemented (79bff8136ca305502b1d30245b758badb7a7645f). Eight local drought arms executed in JS isolate, summaries 17dc7c6d43db3848175b360ae7dac1ea51201d55 and dad21c6b3c115952858ea9f4758937d15ba7ff4c. At 1536 steps, diet .5 year5 refuge .52459 vs .40013 carrion-only, year30 affected .54036 vs .32469; diet 1 year5 refuge .53954 vs .40680, year30 affected .81316 vs .41207. Symmetric splitting barely changes carrion-only results; transient affected-patch densities remain sensitive (diet-aware .5 6.28e-5 vs 5.15e-5 at 768/1536). N/E residual <=1.78e-14/1.14e-13. Score is normalized potential intake, not explicit competition or travel cost; initial states independently spun up, finite-area extinction unresolved. Next common-state diagnostic and finite-area sensitivity; do not claim transient convergence or production integration. Native CI and Pages unverified.

7d-4c-3e: finite-area diagnostic committed 719d02b1cdbfa8d0d58c3c4678950f6b81297c3d and 12 arms executed in independent JS isolate; summary b3f7044ccd65a4a88aa29fce54ea82c57faece63. Minimum density over entire 30-year window, not only drought. Local moving specialist affected patch minimum 2.83e-53 vs refuge .02283; moving diet .5 affected 1.47e-5 vs refuge .04583; diet 1 affected 2.20e-6 vs refuge .04309. Regional specialist minimum 1.01e-13; diet .5/.1 (1.0) minima .00597/.00602. Area for expected one adult-equivalent is inverse density; Poisson zero at minimum is illustrative snapshot only, not extinction probability or demographic process. No hard clipping or runtime extinction introduced. Next explicit integer/stochastic demographic and immigration comparison or conservative extinction-event ledger, with shared initial states and timestep checks. Native CI/Pages unverified; progress unchanged.

7d-4c-3f: annual deterministic one-adult-equivalent extinction sensitivity bound, script ff9a8fa4ec79dd1cfcf8d83b8419b0fce13f38f3, 24 arms executed in independent JS isolate, summary b4f20decb6a99f92e7439fba09cfad4cbd54ecf1. At 100 ha all isolated drought-affected populations extinguish; at 10000 ha omnivores persist but specialists extinguish. All six local moving arms show affected-patch extinction and subsequent threshold crossing by immigration, regional symmetric arms no rescue. Removed body N and energy/reserve transferred algebraically to carcass stocks; reported residuals measure kernel only, not independent event ledger. Annual clipping may kill fractional immigrants and is not stochastic demography; no production integration. Next decomposer prototype can proceed in parallel with unresolved common-state transient convergence and demographic refinement; do not mark full 7d complete. Native CI/Pages unverified.

7d-4d-1: detached microbial N cycle kernel 002344a32d5febaefc5871580252c54e29306fb2; external organic-input experiment 272a6845393674120ba49455bd5d1cfd913f3b6e; eight arms executed in independent JS isolate, summary c5beadb7dd96bf86a759ab26720017f38dbceacd. At 768 steps/year, normal year10 organic N 1.06569, drought 5.80308, cold 5.75006; drought microbial N .152196 at year5 to 6.91e-6 at year10, .142795 at year30. No inoculum yields zero mineralization. Max cumulative N residual 9.86e-12. External supply 1 kg N/ha/year, no plant uptake, carbon/energy not modeled; not a closed ecosystem or proof of equilibrium. Constant mortality and moisture/temperature multipliers provisional; dormancy, substrate-specific C:N, energy and integrated replacement of existing decay remain open. Native CI/Pages unverified; no full unit completion.

7d-4d-2: optional active/dormant microbial N pools, conservative sleep/wake and mortality transfers, default dormancyRate=0 (10cf543266bd068aa28a1791846e47a39431df25). 24 matched arms at 192/768 steps, script dfdbd315004e60ae11b40dd22e44b6d92e5a7edf, executed independent JS summary f4d62e2da0b5fe23c1011f201f76f268d1c1e576. Max cumulative N residual 1.06e-11. At 768, drought year10 total microbial N .00000691/.092234/.118361 for sleep rates 0/4/12; year15 organic N 10.7984/.493965/.585075. External supply remains fixed, no plant uptake, rates illustrative, carbon/energy and empirical calibration pending. Next integrate plant litter and mineral uptake replacing fixed decay, not double counting; native CI/Pages unverified, progress unchanged.

7d-4d-3: closed plant-microbial N coupling with fixed decay disabled in dynamic mode (ed9204fdd88ce663db1ec985875885d536b260c9), experiment f6c1f09f20b3870978a5b343a40f06e79109aca3, 16 arms executed independent JS summary bc349731f5a03cb5c11427499ebe54137d9437fc. Max N residual 7.88e-12. Fixed control production 626.30 kg DM/ha/year at 768; dynamic seasonal model collapses before drought even with dormancy, nearly all 20 kg N/ha trapped in litter. Saturated active growth uptake*assimilation=3/year vs mortality 2/year, only 1/3 year moist; no-dormancy annual net growth upper bound -1/year. Dormancy 4 insufficient under chosen switching/mortality. Do not force plant productivity or tune solely to survival; next compare seasonal microbial invasion threshold, moisture persistence, dormancy and uptake sensitivity with matched N budgets. Fixed control retains inert .1 microbial N for equal initial total. Carbon/energy, animal coupling, native CI/Pages pending; no completion claim.

7d-4d-4: independent microbial moisture forcing (b50092ecd927195e2aa0d14ab01d472088db3356), factorial seasonal diagnostic 6fb2288fbcabcf72a29771b9174833f9c1980773, 36 arms executed in JS isolate summary 89fb8013c72487412c9e3e55a131b461b1622c01. At 768 steps, uptake 12/dormancy 12/retention 3 months gives production 608.50/603.41/608.49 at years 100/110/130; uptake 24/dormancy 4/no retention 612.51/613.02/612.51. Uptake 24/no dormancy/1 month retention gives 621.85/.206/649.33, severe recovery lag. Max N residual 7.52e-12. Retention is exponential activity proxy reset by rain, not conserved soil water; plant moisture unchanged. No empirical parameter selection or equilibrium proof. Next matched 100/1000-year controls and conservative soil water coupling, then animal detritus integration; native CI/Pages unverified, progress unchanged.

7d-4d-5: millennium experiment 5b8b20a1d01e469b0a28b131e42337de2da75689; 24 arms executed in independent JS isolate, summaries 54b3fe546de7c77ff227bb256a40833ced372c52 and 4a0a50b4bf87dcb409197d1b3562bda43cfea1a5. Three parameter sets, two initial N partitions, matched normal/years501-505 drought, 192/768 steps. Fine year1000 production 608.202/612.510/621.855, all matched starts and drought controls converge within numerical precision at annual sampling; final 100-year stock ranges <=6.26e-13. Fine max N residual 3.48e-12. No-dormancy arm year510 production .205568 vs 621.855 pre-drought, year530 649.328, eventual recovery. Two initial partitions do not establish global uniqueness; positive continuous microbial inoculum, fixed seasonal forcing and nonconservative moisture proxy remain. Next conservative soil-water bucket with explicit precipitation, ET, runoff and drainage; then detrital animal integration. Native CI/Pages unverified, no full unit completion.

## Approved 2026-12-23 — Nested global water and energy architecture
Retain 457 detailed Nile/Sahara tiles as geographic compartment C1; C2 aggregates external land and C3 ocean. Each has phase-specific water stocks; external land may later split into upstream Nile and monsoon regions, ocean into relevant basins. Use extensive mass units across unequal areas, with explicit area conversion for local depths. Global modeled water is conserved (including any inactive reservoir); energy is open to solar input and outgoing radiation. Solar latitude/season forcing, rotation and geography constrain transport; geothermal is negligible for baseline global climate. Heat capacities, ocean thermal memory, latent heat and bounded transport must precede claims of physically driven climate variability. Fixed modern forcing remains control; stochastic circulation is a labeled reduced-order surrogate, not physical proof. No arbitrary rainfall creation or reset of stocks. Interventions change transport/condensation or energy forcing for five years, then restore only forcing, allowing recovery, overshoot, alternative equilibria or extinction. Preserve historical zero-water tests as extreme controls. Add wet pulses, multi-year wet periods, upstream floods, drought-followed-by-flood, ephemeral lakes, runoff, groundwater, erosion and deposition. No forced recovery or fixed target population. Use matched deterministic seasonal controls before statistical equilibrium tests; assess conservation, nonnegativity, timestep convergence and multiple initial conditions. Existing six extension units remain; following are substeps within them, not additional counted milestones:
- 7d-5a-W1: detached three geographic compartments, phase stocks, conservative transfer kernel and five-year dry/wet intervention.
- W2: local soil bucket, surface storage, infiltration, drainage and ET; area-aware 457 tile interface.
- W3: river routing, floodplain and depression storage, upstream boundary and groundwater; flood tests.
- 7d-5b-E1: solar/radiative heat budget, heat capacity, conservative heat exchange and latent heat.
- 7d-5c-E2: circulation-dependent moisture transport, regional subdivision and calibrated internal variability.
- 7d-5d/5e: coupled human-free seasonal/statistical spin-up and matched dry/wet/flood stress tests. Complete animal detrital coupling and soil nutrient/erosion processes before full ecological acceptance. Keep native CI, checkpoint and Pages verification gates. No runtime integration implied by this amendment.

W1 first diagnostic: transfer kernel 50de56459bb83f3aa573fd202cb7c079530f3952, experiment a17932f32b90e1ba891c5f9b93535a7282220ec3, eight executed arms summary c5b039da7f6b305b2d43acbd302d8c2cdd423589. Total 100000 arbitrary mass units; max cumulative residual 4.87e-9. Fine baseline year100 precipitation 285.226, year105 alpha0/.3/1/1.7 gives 10.521/95.903/285.226/461.924; year130 285.140/285.168/285.226/285.277. No annual overshoot in sampled dry recovery; no forced reset. Condensed stocks lump surface/soil/groundwater; rates illustrative, no heat or actual tile coupling. Next donor saturation edge tests and W2 explicit surface/soil/groundwater; native CI/Pages/checkpoint not verified. No milestone completion claimed.

W2 first detached soil bucket: kernel 97d5177f595a9cedd350d8678b44667ef9042835, experiment 0e5a4d4662894577c7ba7101709ac2e08b50db31, 16 arms executed independent JS summary aa9acd1ae48120637526492d42fc5652eb53eabb. Max local cumulative residual 5.22e-11 mm. At 768 steps, capacity100 baseline groundwater81.486, zero-rain year105 49.424, year130 78.839; wet year105 271.126, year106 301.358, year130 102.852. Capacity200 baseline30.942, wet year106 421.046. Surface storage unbounded in this diagnostic, wet peak1033.33 mm equivalent depth not a predicted lake. Groundwater baseline differs ~9-12% across timesteps; refine flux ordering/integration before acceptance. Rain externally prescribed in this local test; evaporation/baseflow exported in ledger, not yet connected to global stocks. Next bounded surface overflow, convergence and global area-aware coupling; donor saturation tests still pending. Native CI/Pages/checkpoint unverified; no milestone completion.

W2 refinement: bounded surface overflow and fixed maximum internal substep wrapper, legacy kernel preserved (186271a782022cea32128f419b79bcf50debbe3e). 24 arms script 4a6aea606778c62452fa6e25ea704b0a8b77141b, executed independent JS selected-year summary c4d5c75ebd91cf27a507c694911719321c5437ea. Outer 192/768 identical stocks at same inner resolution; 3072/6144 baseline groundwater difference <0.4% for capacities10/100 mm. Max cumulative residual 1.87e-10 mm. Fine wet annual runoff 623.333/533.333 mm, groundwater year105 68.119/102.020 vs baseline68.119/83.568. No actual topographic routing yet; runoff exported in ledger. Internal substeps expensive for 457 tiles; adaptive/analytic refinement and area-aware routing pending. Prescribed rainfall, no global coupling; native CI/Pages/checkpoint unverified. Next area-aware conservative coupling and explicit routing. No milestone completion.

W3-1 detached directed channel routing: kernel 872a1c4d5007471dbe954ca9fad047246d33c898, script 806d986bff769b8ea06f11551924179321d0da33, nine executed arms selected-year summary 0724fa0588662f8064238db57ef67b19de7d4987. Unequal area conversion 1 mm on100 km2 =100000 m3 =2 mm on50 km2; order check passed. Strict downhill single receiver, finite channel residence, explicit outlet. Fine normal annual input25e6 m3, first zero-input year outlet7.76033e6, fifth2651.53; first post-wet year outlet40.51995e6 vs input25e6. Max cumulative residual .000473 m3. Fine/coarse peak at confluence differs ~1.5%, 768/3072 ~0.3%. Synthetic graph and prescribed runoff, not actual Nile or coupled soil/atmosphere. IncomingDepth diagnostic only, already stored in channel, must not double count. No depression storage, flooding, channel infiltration or groundwater coupling yet. Next explicit channel-to-floodplain/depression exchange and spill routing, then actual terrain and global ledger. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-2 detached floodplain/depression exchange: kernel e3ec8d27b3112695739057a7dab94049f8897b28, script a3714ea84db5157d4d5a93471d8519f7f2e3e3c6, 12 executed arms summary d49f1cd8a573465aeeb2d151eb47274d7aa146e4. Fine 5/20 million m3 capacity, normal annual infiltration 1.031/2.089 million m3, wet year15 1.311/6.182 million; both dry by year15; larger basin retains 55401 m3 at end first dry year vs zero smaller. Max cumulative residual 9.90e-6 m3. Wet area sqrt(volume/capacity) is provisional hypsometry, prescribed inflow, spill/infiltration/evaporation exported, no actual routing or soil coupling. Next connect fluxes to routing and soil/global ledger, test closed depressions and terrain-derived hypsometry. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-3 local coupled water ledger: kernel 40f0e3aef140b2a473e8aaf98be7c0a833cff0a4, experiment 5b8b60e91d97653788982dc12ea13d8c54f86739, 12 executed arms summary facabf1fe6700542e1bf40162110fcf6cecd5f26. Soil runoff/baseflow enter river; basin infiltration enters land surface via pending volume, not direct groundwater; evaporation/outlet explicit. Fine large basin wet year15 groundwater144.126 mm vs matched22.313, year30 32.327 vs4.979; small basin no recharge above control. Max residual 7.17e-7 m3. Initial groundwater not equilibrated; matched controls required. Outer resolution soil year10 differs ~15%, wet groundwater ~2.8%; refine coupled flux exchange. Local rainfall20 mm/year fixed, upstream imposed, basin/land area overlap and evaporation partition not physically calibrated; infiltration uniformly redistributed. Next synchronized substeps and separate inundated/land area, closed basin and routing/global coupling. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-4 synchronized exchange: kernel 9061a645c01ef3df8c31bfacb52bbcdf9fe855cd, script 704fa9ce957fe2ddbe446600ed427f1c36298a9f, 24 executed arms summary 75e2d56a6c14596d554d982ac9d44bac608c8819. Outer 192/768 identical sampled stocks at matched inner resolution; inner3072/6144 large basin wet year15 groundwater162.972/163.359 mm (0.237% difference), soil55.4695/55.5059; normal year10 soil22.4444/22.4366. Fine year30 wet groundwater38.351 vs control4.979. Max cumulative residual 6.55e-6 m3. Earlier wet recharge magnitude was timestep sensitive; qualitative contrast persists. Fixed substeps expensive, not proof of general convergence. Area overlap, rainfall/evaporation partition, closed basin and actual terrain/global coupling remain open. Native CI/Pages/checkpoint unverified; no milestone completion. Next area partition and closed basin.

W3-5 detached partitioned basin: kernel 6274d38f36e9d7a366f754a2b0102c618886b18a, script 7529309b26d75c6d1f23b38d7065c925a60c11c5, 12 executed arms summary 607ea1be850eb43ee61f5e41d25c83a56ee480e0. Fixed soil footprint, exposed fraction scales land ET and rain, wet fraction receives direct rain; closed basin zero outlet, reference volume not hard cap. Fine wet year25 closed/open lake3.947/1.006 million m3, groundwater191.870/21.979 mm; year40 groundwater49.579/4.904. Dry year25 lake14.956 m3 (local rain continues). Max residual6.77e-7 m3. Fine/coarse wet groundwater difference ~0.57% closed, ~1.1% open. Simplified single mixed soil column and lake replacing channel, no spatial seepage, salt, terrain spill threshold or actual routing integration. Initial groundwater not equilibrated. Next integrate explicit drainage graph with basin types and terrain-derived parameters; native CI/Pages/checkpoint unverified. No milestone completion.

## Future research ideas — user approved 2026-12-23
Deferred, outside current milestone count: conserve water in human extraction, industrial/agricultural use, wastewater and physical water embodied in transported crops/products (not virtual water double counting). Model dissolved salts, precipitation/redissolution, burial and evaporite deposits as potential rock salt resources. Explore a separate ~100-million-year geological spin-up using coarse/multiscale time integration, erosion, sedimentation, tectonics, volcanism, mineral transport and concentration, organic burial and thermal maturation, petroleum migration/traps and coal formation. Use resulting synthetic resource distributions as civilization initial conditions, not claims of actual Earth reconstruction. Requires geological forcing and calibration; no implementation implied.

W3-6 basin network: kernel 24fd4db63ff239db544cd2bc517258ad98f300ea, script 9fef16d3f0afe7bff283dc80dcfcba2dc1613148, 12 executed arms summary b42e9ef0b954beb3677a40cc16f1ccbad6105179. Two unequal-area synthetic tiles, synchronous receiver inbox counted in global ledger. Upstream rainfall 400 to1200 mm/year increases routed water ~4.04 to27.81 million m3/year; downstream rain fixed20 mm. Fine wet year25 open/closed lake5.107/106.755 million m3; year40 0.790/73.609 million, groundwater80.556/691.748 mm. Max residual6.04e-6 m3. Order check passed only simple initial condition; fine/coarse closed normal groundwater differs ~8% at year40, wet ~0.7%. Closed lake excessive depth possible due to capped area and no terrain spill; seepage recycling and no groundwater lateral export are provisional. Next terrain hypsometry/spill and groundwater lateral transport before 457 tile deployment. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-7 detached elevation-band hypsometry and sill overflow: kernel 9686c285e35f4befb566ccfb12eaf44ce61e519c, experiment 8f53d96f44aef815459236b5a965a970b3abf8b3, nine executed arms summary a5754dacecb50ea800fe7501a1cdb16433e0419d. Synthetic bands 1/2/3 km2 at 0/2/5 m, sill 5 m capacity11e6 m3. Fine annual spill normal2.02246e6, wet year15 9.81055e6, dry zero; dry year15 level2.19082 m vs normal4.69082. Max cumulative residual6.974e-5 m3. 768/3072 wet year15 annual spill difference .020%; finite rate permits transient above sill. Downstream cumulative receiving ledger only, not a dynamic second basin; prescribed inflow, no soil or groundwater coupling, stepped hypsometry, no DEM calibration. Next connect terrain spill to partitioned basin network and groundwater head exchange. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-8 detached groundwater head exchange and spring threshold: kernel bfeb9bbe16e570d06465760a683047bec0a10dca, experiment b822be2c03162c5ef831c1d070892fdddba47dfb, 18 executed arms summary eb374aca10e425199bf8ff3e350064d6e0465692. Fine k200000 dry year35 spring1.18593e6 m3/year vs normal1.91027e6; k1000000 dry .212777e6 vs normal2e6. Wet year35/36 k200000 3.35893/3.41652e6. Disconnected receiver no spring. Max residual4.538e-5 m3. Lumped aquifer, prescribed recharge, instantaneous surface threshold, spring output not yet routed, no actual geology; explicit exchange needs stability checks for high conductance/large dt, donor limiter alone does not prevent head reversal. Next integrate terrain spill and groundwater with surface/soil network; native CI/Pages/checkpoint unverified. No milestone completion.

W3-9 integrated detached hydro network: kernel 784b87f2867a3b8631d3408d140e7b50afd7791c, experiment 909eda3fc28fa3eda225af30c7577dfa08ebf59b, 18 executed arms summary ec0f8cb788662aaed3954c01b3cc676f2bfded0d. Rain-only external input; soil drainage and lake seepage feed aquifer, spring feeds lake, spill exported or pending downstream. Fine dry receiver zero rainfall: k0 no lake; k200000 normal/dry year35 lake869184/499932 m3, k1000000 1510022/370685 m3. Max residual2.262e-6 m3. Gross spring includes recycled seepage; not net new water. Moderate connectivity control still transient. Both experimental outlets external, internal surface routing branch not exercised. Stepped hypsometry causes discontinuous evaporation at band boundaries; refine and test high conductance stability, bidirectional lake-aquifer head exchange and actual downstream routing before terrain rollout. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-10 detached bidirectional lake-aquifer exchange: kernel 0202ec316ff691148fd55ebdedb29ec722a03d21, experiment 3a0d00d8e46b7a223b282b9e52c3712611791f0a, 18 executed arms summary dc8932c65c807f11b9cfd62b07b6909f8105359e. Equilibrium bounded relaxation prevents overshoot for isolated pair; approximate rate across elevation bands, not exact nonlinear Darcy integration. Fine k200000 lake/ground initial year10 lake1128035/1125300 m3, k1e7 both1142857 m3. Both directions observed in connected arms, zero exchange k0. Max per-step residual4.66e-10 m3; no cumulative external ledger in this experiment. Unconfined aquifer surface cap omitted in detached pair; integrate with regional aquifer and avoid duplicate spring flux, test dry-bed conductance and continuous hypsometry. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-11 optional bidirectional network integration: kernel 7ee2e941dc54576f08346c69c3b5d4c7eac377, experiment c05d7721f1dfdb14fe73b34b489aa4302e8c308b, 12 executed arms summary 31711ac161e5784c9607c2e36c0cb392ea7cf671. Legacy default preserved; seepage disabled in new mode, threshold discharge returned before local exchange and cap applied after. Fine year35 dry lake 528318 vs legacy1213501 m3, matched normal1481450 vs1508153; wet upstream routing13.767e6 vs normal2.079e6 m3/year. Max cumulative residual4.26e-6 m3. Negative head-exchange flux not observed in sampled annual totals; cap discharge not separately reported, so do not claim demonstrated bidirectional network reversal. Dry year35 lake differs 4.78% between resolutions; stepped area and split cap need refinement. Next distinguish cap discharge, use consistent lake/aquifer boundary geometry and test reversal with higher aquifer surface threshold, then refine timestep. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-12 head cap sensitivity and separate discharge diagnostic: kernel 46cfe1b456e56f0f47f7518380befd0a153163c2, experiment 30a9123574871e35727de2b640ba7934125f57de, 18 executed arms summary 803e26fd4dd90489503e5f0f968378a12db37e04. Existing independent surface parameter varied 3/6/10 m while lake bottom fixed 3 m. Fine cap6 wet year35 gross lake-to-aquifer117698 and aquifer-to-lake88181 m3, dry year35 aquifer-to-lake291896 and zero cap discharge; cap10 wet both directions37852/239322 with no cap discharge. Max cumulative residual5.09e-6 m3. Synthetic geometry, cap overflow still routed to lake as approximation; no new geological calibration. Next continuous hypsometry and timestep refinement, then regional network stability. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-13 optional continuous hypsometry: kernel 091cfe449e24c12b3918ca93810064100acafd82, experiment 741f86eaac2821960fb1d8a6233a3cde864280da, 12 executed arms summary 53da007ae167dd59df312da176eb7a5c35404c8c. Uniform elevation spread 1 m per band, integrated area-volume relation, legacy default unchanged. Fine smooth normal/dry/wet year35 lake901719/218431/971600 m3 vs stepped1449422/499897/1498974; geometry changes actual capacity, not just numerical smoothing. Smooth dry year35 coarse/fine difference2.58%, stepped ~0.001%; refinement still needed. Wet bidirectional exchange retained. Max cumulative residual4.81e-6 m3. Next synchronized refinement and geometry inverse tests; optimize repeated bisection before 457 tiles. Native CI/Pages/checkpoint unverified; no milestone completion. Future portability idea: separate planetary terrain and physical parameters, potentially Mars; deferred, requires phase/atmosphere/gravity/energy models, not current scope.

W3-14 analytic interval inversion: kernel 13e3561d2bca58078a124756132038a728a66c92, 3000 in-memory comparisons across three positive-rise geometries max level difference8.88e-15 m and inverse volume error1.86e-9 m3. Six 60-year runs experiment 3283d8d018231cff821b9be49aeda4920679056e summary 20b2929624f0e8887228310491d7a565361ee4eb. Dry year35 lake 218431/219882 m3 at 768/3072 steps, difference0.66% relative fine. Max cumulative residual5.15e-6 m3. Full engine speed not benchmarked; interval lookup still repeated. Exact knot and mixed zero-rise edge cases need explicit regression; synchronized outer/inner wrapper not yet implemented. Next regional network and synchronized refinement. Native CI/Pages/checkpoint unverified; no milestone completion.

W3-15 five-tile regional network experiment 8c04de3accc8c2a2fc74b9ab1c89e11c66ee1c59 summary 403a8e627aa27b6dc303be7defb6a3916c74928a; 12 executed arms, separate east surface and west groundwater routes. Fine normal year60 west/desert lakes 28.975/11.173 million m3 with groundwater links vs zero without; east/coast dry at annual samples with links, versus 2.277/0.862 million without. Wet intervention temporarily activates east surface route. Max cumulative residual4.47e-5 m3. Closed basins exceed represented elevation range and grow without demonstrated equilibrium; desert identical growth across climate arms indicates cap-limited flow, requires finite terrain extent, overflow and head-consistent discharge audit. No claim of realistic regional calibration or simultaneous perennial rivers. Synchronized wrapper, high conductance stability, native CI/Pages/checkpoint remain open. No milestone completion.

W3-16 finite sill regional experiment 5eb9a20294923ff8f24732fb25946d82a04e4b04 summary 6de79a838cb44610cc8206f196286a44d16fbb8c; 12 executed arms using existing spill kernel, west sill8m to desert, desert sill5m to external outlet. Fine normal year60 west/desert 5.038/2.309 million m3 vs unbounded28.975/11.173; west-to-desert spill year30 597475 m3, dry year35 and40 zero, year60 568467, wet year35 1242018. Max cumulative residual2.35e-5 m3. Finite sill is a soft overflow threshold, not hard capacity; downstream topology prescribed, not derived from terrain; no equilibrium proof or groundwater cap correction. Next head-consistent exchange and discharge audit, synchronized refinement. Native CI/Pages/checkpoint unverified; no milestone completion.
