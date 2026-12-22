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
