# DC001–004 closed-tile diagnostic (v1)

Five existing tile IDs in the fixed 457-tile scenario, selected to span contrasting river and desert environments. Each trial starts without humans, runs quarterly for 300 years and records year 0 through 300. Three opening population scale factors (0.5, 1, 2) use the same deterministic random seed 42 (matched random draws, not independent replicates). No movements between tiles, hunting or spontaneous recolonization. 15 runs / 4,500 tile-years.

Year 300, all three opening-density arms yielded identical integer headcounts in this model:

| Tile | Annual rain mm | River | Hare type | Gazelle type | Wild bovid type | Fox type | Lion type |
|---|---:|---|---:|---:|---:|---:|---:|
| hex:26948 Nile delta | 91 | yes | 7369 | 11819 | 2543 | 162 | 0 |
| hex:26433 Nile valley | 1 | yes | 9950 | 34651 | 102 | 299 | 101 |
| hex:26701 northern dry margin | 110 | no | 9815 | 9627 | 0 | 194 | 0 |
| hex:95736 Sahara semi-desert | 37 | no | 2610 | 0 | 0 | 37 | 0 |
| hex:25515 waterless desert | 0 | no | 0 | 0 | 0 | 0 | 0 |

- Geography from the existing scenario source (source revision recorded in summary.json), WorldClim 1970–2000 climate and ESA 2020 land cover. Annual rain is repeated seasonal climatology, not historical/paleoclimate or interannual stochastic weather.
- River/lake links indicate presence, not volumetric water availability. Hypothetical 4% river/1% lake land corridor and rain-dependent bare-ground vegetation; modern crop fields are not counted as wild plants. Plant pools are provisional kg biomass proxies, not measured productivity.
- Food pools are finite and shared. Prey kills cannot exceed opening prey; edible carcass mass cannot be double allocated. Unconsumed biomass stays in plant stocks; unconsumed carcass mass leaves this simplified food web. No nutrient cycle, scavenger, aquatic species, age or sex structure. Stochastic rounding of expected births/deaths is not full demographic sampling.
- Functional guilds and all biological coefficients are assumptions for demonstrating mechanisms, not historical species distributions or actual population estimates. Earlier exploratory tuning of feeding niches, water tolerance, refuge and predator territoriality is not independent validation. The same-seed convergence of the three density arms is a diagnostic observation, not evidence of ecological realism or general stability.
- history.csv: annual closing stocks (year 0 opening); plants in kg proxy, animals integer headcounts. summary.json: habitat and parameter assumptions, initial and final states, cumulative birth/death/predation accounting, mean/min/max/CV and half-window change and zero years over years 201–300, and CSV SHA-256.
- Run: `node scripts/run-dawn-ecology-samples.mjs`; tests: `node --test engine/tests/dawn-ecology.test.mjs`. Seven new tests, 128 focused tests including regressions passed.
- DC005 movement and DC006 full-scope multi-seed spin-up remain open. Existing economic simulation and frozen 457-tile control remain unchanged.
