# NS002 — Nile–Sahara release geography

Inspected Earth version `c33b627c09d8c448132af504b7f183193d99a16f`.
The previous 203-tile experiment is kept as a **historical comparison**, not a closed regional map.

## Audit

Reuse the original 3-step reciprocal-neighbor expansion and whole reference-region selection in `scripts/test-nile-sahara-merchant.mjs` (it remains unchanged). The actual historical sample consists of 197 eligible local cells in 23 reference regions, plus six globally seeded civilization origins (four in South America, two in Africa outside the local area). The local cells form two disconnected components: Nile 80, Sahara 117. Geometry is defined by permanent tile IDs and reciprocal edges, not historical political borders.

A deterministic multi-source breadth-first search over eligible land (land fraction > 0.5 and finite climate) gives a shortest connection of 20 edges and 19 additional interior cells from hex:26173 to hex:95651. No actual existing road or viable transport is asserted by geometric adjacency. No shorter such path exists in this mesh under these eligibility rules.

Following the user's instruction to focus on the Nile–Sahara region, the provisional first release retains all 197 local cells and includes exactly these 19 connector cells, for **216** total. The six remote global origins are excluded. Six provisional genesis cities may still be generated, but only inside the bounded local geometry. The 197 disconnected geography remains available as a diagnostic counterfactual, not the chosen release.

- Machine-readable immutable reference and old/global identities: `world/scenarios/nile-sahara-scope-v1.json`
- Selected provisional scenario and explicit starting parameters: `world/scenarios/nile-sahara-release-v1.json`
- Reproduction: `node scripts/audit-nile-sahara-scope.mjs` (regenerate intentionally with `--write`, not on every run)
- Initialization API: `initializeNileSaharaRelease(fullGeography, scope, release)` returns the bounded geography and normal scenario state; use the same geography for later planning/checkpoints.
- Tests: `node --test engine/tests/nile-sahara-scope.test.mjs`.

## Starting assumptions and limits

Relative year 0, seed 42, uniform 100 residents per cell (21,600 total) and existing primitive tool technology; no absolute historical era is asserted. Uniform population is only for developer initialization; **habitable-area and actual settlement allocation are not yet integrated**. No usable assumed ore reserve or extraction is injected; evidence-calibrated or explicitly provisional mineral deposits remain future work. Initial conditions are not historically accurate or tuned. The bounded scenario cannot inherit global genesis cells or import goods/people/food from outside. The projected earth includes only reciprocal in-scope neighbors; original Earth geometry is not edited. A distinct reference source prevents resuming from the global geography by accident.

The existing river proxy sums only in-scope rainfall in this bounded geography; it is **not** an adequate Nile discharge model. External upstream river inflow needs explicit hydrological boundary inputs, calibrated separately in NS010, without implying an external economy. Global geographic-economy/basin modes are disabled in this provisional release to avoid importing unbounded water or transport state. Corridor capacity, safety, settlement potential and actual trade are not demonstrated by the topological link. No integrated annual 216-tile run was performed at this stage; NS004–008 remain the immediate priority.

## Browser regression

The previous economics-lab CI controlled experiments passed, but the browser job failed because a new top-level import of the Node-only checkpoint codec reached browser JavaScript. NS003 replay now lives in `controller/nile-sahara-labor-lab.mjs`; the browser-safe shared fixture logic remains in `controller/economics-lab.mjs`. Static import graph audit and local fixture regression pass; browser CI must confirm the repair.
