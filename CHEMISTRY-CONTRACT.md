# EC-07chem-16a reaction contract
Use mol reaction extent internally, kg elemental N/C/P and kg molecular O2/H2O at legacy boundaries. Atomic masses H 1.008, C 12.011, N 14.007, O 15.9994, P 30.973762 g/mol. No implicit conversion of generic C to CH2O. Preserve legacy rounded coefficients in controls.
Species registry: NH4+ (N1 H4 charge+1), NO2- (N1 O2 charge-1), NO3- (N1 O3 charge-1), N2 (N2), O2 (O2), H2O (H2 O1), H+ (H1 charge+1), CH2O (C1 H2 O1), CO2 (C1 O2), urea (C1 H4 N2 O1), NH3 (N1 H3).
Nitrification produces 2 mol proton equivalents per mol N oxidized; store signed cumulative acid-equivalent flux, not free proton concentration or pH. This is a boundary ledger for unresolved buffer chemistry, not closed aqueous charge/speciation. Denitrification consumes proton equivalents; explicit buffer capacity or prescribed boundary required before integration. Water generated/consumed is molecular mass, not an independent elemental stock. Energy yields remain provisional; no ATP molecular closure.
Call-site search (bounded, not exhaustive, default branch):
maintenancePathwayStep: []
nitrogenSpeciesStep: []
nitrogenFixationStep: []
ureaHydrolysisStep: []
growthBudgetStep: []
Next 16b validate balanced nitrification reactions and finite oxygen with opt-in adapter; existing maintenancePathways and allocateResources reused, no new kinetics. Historical search completeness remains open until recursive inventory.