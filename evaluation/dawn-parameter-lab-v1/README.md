# DC009h-7a — numerical and coefficient migration inventory

Scope: inspected Dawn ecology, landscape, population, harvest, food, processing, capital, tools, expedition and chain kernels/controllers. Not a repository-wide exhaustive audit. Legacy controls unchanged.

| Source | Current behavior | Migration contract |
|---|---|---|
| engine/src/models/numeric.mjs | count requires safe integer | retain for indices/seeds; use nonnegative for aggregate stocks |
| controller/dawn-ecology.mjs; engine/src/models/ecosystem.mjs | floor initial animals; stochastic integer kills, births, deaths; two-survivor gate | continuous expected flows; density-based encounter and reproduction; no arbitrary rounding extinction |
| controller/dawn-landscape.mjs | integer animal validation and genesis; rounded observer frames | version state; keep display rounding separate from diagnostic totals; seed and quarter remain integer |
| engine/src/models/dawn-population.mjs | integer population/injury inputs; floor worker fraction | continuous population, injury and labor ledgers; preserve birth/death accounting |
| engine/src/models/dawn-human-harvest.mjs | floor both harvest cap and expected hunt yield; integer hours | continuous bounded stock debit and labor; retain encounter saturation |
| engine/src/models/dawn-food.mjs | integer drying hours; integer daily loop | fractional labor; day index discrete; time-dependent spoilage |
| engine/src/models/dawn-processing.mjs | integer hours; ceil processed mass/rate | exact aggregate labor debit; preserve mass and energy ledgers |
| engine/src/models/dawn-capital.mjs | fractional facility equivalents | preserve; calibrate build/maintenance/depreciation |
| engine/src/models/dawn-tools.mjs | integer manufacture, material floors, per-tool arrays, worker floor denominator | aggregate tool-equivalent stock and work-in-progress or explicit individual tools; conserve material and wear |
| engine/src/models/dawn-expedition.mjs | integer party/hunt hours; ceil travel and ration days | separate discrete expedition event from continuous aggregate flow; no fractional delivery before arrival |
| controller/dawn-chain.mjs; engine/src/models/dawn-chain.mjs | floor trips; ceil travel/ration time; integer labor | aggregate capacity and in-transit inventory, exact labor; preserve individual trip feasibility |
 
## Initial coefficient inventory (actual source values, not calibrated)
- Population per quarter: birth .01, natural death .006, max hunger death .15, recovery .75, worker fraction .6, hours 540, injury hours 120.
- Food daily loss: fresh meat .25, fish .35, plant .15, dried .005; drying energy retention .8, rate 2000 kcal/hour.
- Processing: manual 1 kg/hour, facility 4 kg/hour, dry mass retention .35.
- Capital: 120 hours and 80 kg wood per reference facility; maintenance 12 hours and 4 kg wood; unmaintained decay .05 per settlement step.
- Chain: speed 4 km/hour, cargo 25 kg/trip, ration 2200 kcal per charged day, opportunity cost 100 kcal/hour, wood valuation 100 kcal/kg. These are detached experiment assumptions, not universal constants.
- Ecology: provisional guild birth, mortality, stress, food/water requirements, territory, suitability and encounter parameters; complete registry deferred to 7c.

## Acceptance and open work
No engine change or numerical experiment in this audit. Remaining callers (wildlife, human budget, patch movement, aquatic, carcass and save/load adapters) require inventory before their respective migration. Each model must retain its legacy replay and use a versioned continuous contract. For time conversion, a probability p per interval becomes 1-(1-p)^(dt/interval); do not treat all probabilities as linear rates. Scale physical mass, energy, population and labor together. Healthy desert is a valid baseline; no target population or forced survival. Compare fixed and seasonal forcing, initial states, perturbations, timestep convergence and conservation; empirical calibration is separate.

## Supplemental audit — movement, exposure, fish and checkpoint boundaries

| Source | Finding | Required migration |
|---|---|---|
| engine/src/models/dawn-human-budget.mjs; worker-day-budget.mjs | floor workers; integer person-days, hours, requests and work lots | fractional aggregate labor; retain discrete job events only where modeled explicitly |
| engine/src/models/dawn-wildlife-risk.mjs | integer workers/animals/exposure; loops over workers to sample competing risks; already reports expected injuries/deaths | use expected competing-risk flows in aggregate mode, preserve sampled legacy mode; scale density and contact units jointly |
| controller/dawn-landscape.mjs | stochastic rounded movement and transit deaths; exact integer equality ledger; integer state and founder validation | simultaneous continuous flows, bounded outgoing stock, scale-aware residual tolerance; version checkpoints |
| controller/dawn-habitat-patches.mjs | continuous area/capacity, integer year loop | retain discrete loop and area closure; distinguish inactive residual from degraded habitat |
| engine/src/models/dawn-fish.mjs; controller/dawn-fish.mjs | continuous fish biomass, births/deaths and exponential catch; integer effort; checkpoint requires identical patch IDs and capacity | preserve continuous biomass, allow fractional effort; version checkpoint units and preserve geographic identity |
| engine/src/models/dawn-carcass.mjs | integer heads before mass conversion | continuous harvest-equivalent mass with explicit conversion; conserve all outputs |
| engine/src/models/dawn-exploration.mjs | ceil survey labor; integer quarter/observation age | fractional aggregate survey labor; retain quarter index; confidence half-life in physical time |
| controller/dawn-human-harvest.mjs; dawn-fish.mjs | sequential allocation by tribe ID | test ordering bias and shared resource competition before integration |
| controller/dawn-food.mjs | detached transaction, does not advance ecology/demography | integrated clock must settle each flow exactly once |

Additional actual provisional coefficients: human baseline 2200 kcal/person/day, 3 L/person/day, 6 work hours/day, 90 days/quarter; fish water area fraction .05, capacity 2000 kg/km² water, birth .45 and death .12 per quarter, catch 1.2 kg/hour, energy 1000 kcal/kg; landscape movement .10 herbivore/.15 carnivore times advantage, transit loss .005 within tile/.03 across tiles; knowledge half-life four quarters, survey hours ceil(40+8 sqrt(areaKm²)). Fish capacity currently requires river-bank kind even if lake flag is present: audit lake-margin exclusion as a separate model behavior, not a unit conversion.

Checkpoint contract: keep legacy integer schema and frozen replay. New aggregate schema must store unrounded finite nonnegative values, explicit schema and unit version, time index, parameter set, geography identity and any stochastic state. Test JSON roundtrip and split-run equivalence before adoption. Current landscape and fish validators inspected; actual full save/load adapter and browser roundtrip not yet inspected or tested. No claim of repository-wide coverage. Core Dawn audit is sufficient to design isolated primitives; remaining adapters are integration gates, not permission to migrate legacy state.

## 7d-2 fixed-forcing bifurcation analysis
For positive moisture and seed, zero pressure, v=S at equilibrium. Soil residual factors as (1-v)[gamma+(alpha-beta)v+beta*v^2]. With alpha=.04,beta=.08, saddle-node threshold gamma=.005, double root .25. At gamma=.003 the lower stable root is .091886 and saddle .408114; at .007 only healthy equilibrium remains. Independent Python reproduction of the split update at 48 steps/year, initial (.1,.1): gamma .003 year300 (.092215,.092152), year1000 (.091886,.091886); .005 year300 (.194672,.195924), year1000 (.228333,.228502); .007 year300 (.505663,.518652), year1000 approximately (1,1). Initial (.1,1) and (.8,1) recover for all three. A 121-point initial-state grid at gamma=.005 shows slow approach from below, not two hyperbolic stable equilibria. Do not interpret finite-horizon classifications as attractors. Reproduce JS with node evaluation/dawn-parameter-lab-v1/vegetation-equilibria.mjs. JS script execution not independently confirmed. Seasonal diagnostics and empirical calibration remain open; no kernel changes.

## 7d-2b seasonal forage prototype
Separate live herbaceous biomass and dead litter from slow soil condition. Sources: https://catalogue.unccd.int/708_Sahel_Atlas_2012.pdf pp42-44 (rainfall season, lag 1-2 months); https://doi.org/10.1002/agj2.20955 (600 and 2400 kg DM/ha annual herbage at 200 and 600 mm rainfall); https://doi.org/10.1002/2014JF003177 (dry straw/litter and rapid seasonal senescence); https://doi.org/10.1038/s42003-019-0383-9 (distinct woody/herbaceous phenology). Trial growth 12, senescence 6, litter decay 1.5 per year; June-September binary moisture. These are illustrative, not fitted. Capacity set using production observations as heuristic, not independent validation. Python independent reproduction 100 years: K600 at 48 steps/year production 578.416548, peak 589.208274, min 10.791726, closing litter 504.213627; 192 steps same production/peak/min, litter 510.020958. K2400 production 2313.666192, peak 2356.833096, min 43.166904. Annual peak end September. Tests added for periodicity, ledger, drought recovery, refinement; CI pending. No actual monthly data fit, no Nile/desert/woody calibration, no coupling to slow soil or nutrient recycling. Do not claim full empirical validation. Next verify CI and obtain independent seasonal observations or retain explicit calibration gate before coupling herbivores.

## 7d-2c mixed forage prototype
Independent Python reproduction of committed equations, 100 years, grass capacity 600, wood capacity 2000 kg DM/ha, initial wood 1000, June–September moisture 1 otherwise 0. At 48 steps/year final-year min/max grass 10.792/589.208, grass litter 211.143/504.214, wood 1418.266/1437.332, leaf 59.088/164.035, woody litter 60.199/104.849. Closing stocks 131.470,504.214,1430.163,92.952,103.853; 192 steps closing 131.470,510.021,1430.386,92.954,105.035. Maximum absolute ledger residual 1.37e-12. All parameters illustrative; dry leaf fraction .3 is a target fraction, not measured minimum. No independent observation fit, soil coupling, nutrient return, herbivore intake or wood harvesting yet. Tests committed 4ce9c52a85622b21bbd0148168429ed6d252cc86. Prior seasonal CI still pending at initial check. Keep empirical gate open.

## 7d-2d isolated nitrogen cycle
Separate grass/litter dry matter and mineral N; fixed tissue N fraction .015, instantaneous mineralization of decomposed litter, explicit external input and loss. No wood or slow soil coupling yet. Python independent reproduction executed 4800 steps, K600, 4-month rainy season, 48 steps/year. Initial mineral N 0/2/10/20 kg N/ha: year100 production 0/96.360467/481.802333/578.416548 kg DM/ha, peaks 0/98.158299/490.791493/589.208274. Initial 2 with input .2 kg N/ha/year and loss hazard .1/year: production 404.770034. Initial 2 with mineralization zero: production zero in year100. Max absolute per-step N residual 5.33e-15 kg N/ha across these runs. Fixed N fraction and rates illustrative, not empirical calibration. Tests commit 1f7abf45ca79d49f8fdbe62bc8673ec2867a4938; CI pending. Next verify prior CI and integrate shared mineral N with mixed forage, retain soil health separately; independent observation gate open.
