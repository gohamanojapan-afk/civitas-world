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
