# EC-07chem-16 化学反応・水収支監査
Baseline 5c3241efb6839e93e1d865dbc431989651e717e7. 15c CI51762878612/index51762878610 success.
Scope: active EC/ROAD pathway and catalog-listed chemical kernels inspected; remaining historical kernels require call-site inventory before declaring exhaustive coverage. No numerical kernel changes in this audit.

| Existing kernel (dawn-lab prefix unless noted) | Contract / gap |
|---|---|
| carbon-oxidation | explicit CH2O oxidation/photosynthesis, local water/O2/energy verified; not generic C |
| root-carbon, microbial-growth-budget | CNP growth and uptake costs; nitrate reduction, bound H/O, biomass hydration not explicit |
| urea | hydrolysis consumes 18/28 kg water/kg N, reactedWater ledger; NH3/NH4 and CO2 speciation unresolved |
| nitrogen-species, nutrient-cycle | elemental N/CNP transfers, not balanced molecular reactions |
| microbial-maintenance-pathways | NH4 oxidation 48/14 O2, nitrite oxidation 16/14 O2, denitrifier 14/15 nitrate-N per C; water/protons absent |
| nitrogen-fixation | finite N2, C/O2 cost proxy; nitrogenase reducing equivalents/H2/ATP not explicit |
| microbial-necromass, organic-pools | bulk CNP release/transfer; no defined substrate formula or hydrolysis water |
| phosphorus, phosphorus-solubilization, soil-weathering | P transfer and C/O2 cost proxy; mineral formulas, proton/water chemistry unspecified |
| rock-redox, rock-anaerobic, rock-recycling | existing mol H/O/S/Fe and energy ledgers, water reactions; reuse after unit/reference-state audit, not directly kg |
| aquatic-metabolism, aqueous-gas, oxygen-coupled | finite O2/transport or prescribed gas boundary; no chemical H/O closure |
| energy | reference-food energy equivalent, not kJ or chemical mass |
| ec-processing | generic labileC oxidation, no water; explicit CH2O fixture only; no N/P production |
| road-chemical-return | C-only respiration, optional urea/phosphate excretion; urea synthesis energy/H/O and urine water not coupled |
| road-choice/guild/layer | CNP growth/feeding/movement/death; body water separate fixtures, predation/food moisture/growth hydration/travel cost not integrated |

## Ordered gates
16a: inventory call sites and define reaction species, units, phase, charge, proton/alkalinity convention. Reuse allocateResources. Balance atoms and charge before adding water; no generic labileC conversion. Distinguish free water, bound H/O, physical moisture, and reacted-water ledger; never count reacted water twice. 
16b: NH4+ + 1.5 O2 -> NO2- + 2 H+ + H2O; NO2- + .5 O2 -> NO3-. Explicit finite O2, N and water/proton ledger; legacy N-only control unchanged.
16c: denitrification with explicit CH2O donor: 5 CH2O + 4 NO3- + 4 H+ -> 5 CO2 + 2 N2 + 7 H2O. Proton/alkalinity convention must be defined; no forced acid depletion without buffering model.
16d: urea hydrolysis reuse; audit synthesis and excretion (nitrogen source, carbon, ATP proxy, urine water, acid/base speciation); nitrogen fixation and nitrate assimilation reducing equivalents and local energy. No uncalibrated ATP claim.
16e: substrate classes carbohydrate/lipid/protein and biomass composition; explicit representative formulas only, no universal protein formula. Mineral P and rock redox audit, separate optional detailed chemistry if negligible or undefined; document quantitative bounds and deferral rationale.
16f: physical water ownership: drinking, food moisture, predation, growth hydration, migration, death, decomposition, EC collection/return, aquatic exchange; distinguish physical transfer from reaction. Reuse waterTransferStep and existing hydrology; mm/m3/kg conversions by area/density.
16g: one-parent seven-child integrated gate, then two-parent crossing, then 19/133 none/C/F, normal and seven drought placements, short/1yr before 10yr. Preserve 15c and legacy controls. All active reactions must have defined balance or explicit justified exclusion; unresolved active reaction blocks chemical-complete claim. Local CNP/H/O/charge where defined, oxygen, water, energy, nonnegative, order invariance, no duplicate stocks, finite boundary fluxes. External sunlight/geothermal; no global heat closure. 3s target/4.5s diagnostic/6s stop, split arms if needed. No public game changes until gates.


EC-07chem-16a: audit index CI51763212689 success. Reaction contract recorded in CHEMISTRY-CONTRACT.md; mol extent with explicit kg boundary, species/charge, signed acid-equivalent boundary (not pH), no generic C conversion. Bounded call-site search recorded, exhaustive historical inventory remains open. Next 16b local nitrification adapter and atom/charge tests. No numerical changes; spatial gate remains paused.

EC-07chem-16b: base `6ef1f2376d08fa7140235ccb7c64b3b75446011f`, 16a index [51763379602](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51763379602) success. Search nitrification/nitrogen/maintenance, EC-RECYCLE/MIC-CNP; existing maintenancePathways (historical [51487375369](https://github.com/gohamanojapan-afk/civitas-world/actions/runs/51487375369), ece25d84427f961568b87e4ddefd5074f832292c), maintenanceCommunityStep (blob 56e000f5), nitrogenSpeciesStep (d3b9a348), nitrifierStep (18dbf16f). The last two retain legacy N-only transfer and rounded O2/growth kinetics respectively. Reuse pathway species mapping and allocateResources in opt-in [nitrificationChemistryStep](engine/src/models/dawn-lab-nitrification-chemistry.mjs); no new kinetics, no changes to legacy kernels. Requested kg N converted to mol, simultaneous finite pre-step NH4/NO2/O2 allocation; exact chemistry coefficients, molecular water added once to local water, signed acid-equivalent boundary ledger (not pH). No within-step nitrite reuse. No energy/ATP yield or physical water routing claim. [Fixture](evaluation/dawn-parameter-lab-v1/nitrification-chemistry-local.mjs): deterministic single compartment pulse, NH4/NO2 0/1/3 mol, O2 0/.25/2/8 mol, demands 0/1/4 mol N, fixed nitrate/water/acid boundary, 324 factorial + 4 staged/shared/limited cases; analytical extent, N/H/O/charge closure (mol, tolerance 1e-10), nonnegative, input unchanged, zero flux, order invariance, legacy rounded-kernel regression and malformed inputs. 3s target/4.5s diagnostic/6s stop; local 328 cases success, max residual 3.552713678800501e-15 mol, 26.08ms, heap 9938720 B. CI pending; no public game change. Next 16c explicit CH2O denitrification and prescribed proton/buffer boundary after CI; 16d–g, 19/133, fixed C/F controls and historical inventory remain pending.


EC-07chem-16c-1 reuse audit: base 72204dc, index CI51765439843 success. Catalog search denitrif/nitrogen/maintenance found dawn-lab-denitrifiers.mjs (blob f45ec92f): moisture and O2 inhibition, finite nitrate/labileC, growth/death, CNP closure, rounded 15/14 C/N; maintenancePathways (738b5413) denitrifier labileC/nitrate to co2/n2; nitrogenSpeciesStep (d3b9a348) N-only nitrate to atmosphere; allocateResources (ff5a70b8) coupled finite inputs. Reuse existing kinetics and allocation; add opt-in explicit CH2O chemistry only, do not apply both legacy and new debits. Water and acid equivalents absent in legacy. Historical denitrifier CI not independently verified in this stage. Next 16c-2 exact mol/kg and prescribed proton boundary contract; no numerical changes, spatial gate paused.
