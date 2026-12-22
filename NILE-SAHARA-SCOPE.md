# NS002 — Nile–Sahara release geography

Inspected Earth version `c33b627c09d8c448132af504b7f183193d99a16f`.
The previous 203-tile experiment is kept as a **historical comparison**, not a closed regional map.

## Audit

Reuse the original 3-step reciprocal-neighbor expansion and whole reference-region selection in `scripts/test-nile-sahara-merchant.mjs` (it remains unchanged). The actual historical sample consists of 197 eligible local cells in 23 reference regions, plus six globally seeded civilization origins (four in South America, two in Africa outside the local area). The local cells form two disconnected components: Nile 80, Sahara 117. Geometry is defined by permanent tile IDs and reciprocal edges, not historical political borders.

A deterministic multi-source breadth-first search over eligible land (land fraction > 0.5 and finite climate) gives a shortest connection of 20 edges and 19 additional interior cells from hex:26173 to hex:95651. No actual existing road or viable transport is asserted by geometric adjacency. No shorter such path exists in this mesh under these eligibility rules.

The 216-tile v1 candidate (197 local + 19 connector cells) excludes the six remote origins. It is preserved as a **diagnostic comparison**, not the selected release. The 197 disconnected geometry also remains available.

## Approved area revision (v2)

The user approved the **457-tile** contiguous area after reviewing the missing cells. Preserve every one of the original 197 local cells and include all eligible permanent tile centers on or inside their longitude/latitude convex hull. Deterministic monotone-chain hull, inclusive boundary tolerance 1e-9 coordinate degrees; reciprocity and land/climate eligibility as before. This selects 260 extra cells, including all 19 shortest-path cells, across 63 reference regions. Exactly one connected component. Every in-scope reciprocal edge is retained; the former shortest path receives no special road, capacity, investment, or other privilege. The 260 IDs exactly match the independent SciPy diagnostic CSV presented to the user. No source Earth tiles, rings or adjacency relationships are rewritten. The six remote global origins remain excluded; six locally seeded genesis cities are provisional.

The envelope spans approximately 20.7–31.2° N, 4.1–34.6° E in tile-center coordinates, covering parts of modern Libya (217 cells), Egypt (110), Algeria (93), Niger (30), and Chad (7), using existing modern-label reference candidates rather than historical sovereignty. This is a geometric scope choice, not a historical region or inferred transport corridor.

- Selected immutable area reference and historical identities: `world/scenarios/nile-sahara-scope-v2.json`
- Selected provisional scenario and explicit starting parameters: `world/scenarios/nile-sahara-release-v2.json`
- Prior diagnostic versions remain unchanged: `nile-sahara-scope-v1.json`, `nile-sahara-release-v1.json`.
- Reproduction: `node scripts/audit-nile-sahara-scope.mjs` (regenerate intentionally with `--write`, not on every run)
- Initialization API: `initializeNileSaharaRelease(fullGeography, scope, release)` returns the bounded geography and normal scenario state; use the same geography for later planning/checkpoints.
- Tests: `node --test engine/tests/nile-sahara-scope.test.mjs`.

## Starting assumptions and limits

Relative year 0, seed 42, uniform 100 residents per cell (45,700 total) and existing primitive tool technology; no absolute historical era is asserted. Uniform population is only for developer initialization; **habitable-area and actual settlement allocation are not yet integrated**. No usable assumed ore reserve or extraction is injected; evidence-calibrated or explicitly provisional mineral deposits remain future work. Initial conditions are not historically accurate or tuned. The bounded scenario cannot inherit global genesis cells or import goods/people/food from outside. The projected earth includes only reciprocal in-scope neighbors; original Earth geometry is not edited. A distinct reference source prevents resuming from the global geography by accident.

The existing river proxy sums only in-scope rainfall in this bounded geography; it is **not** an adequate Nile discharge model. External upstream river inflow needs explicit hydrological boundary inputs, calibrated separately in NS010, without implying an external economy. Global geographic-economy/basin modes are disabled in this provisional release to avoid importing unbounded water or transport state. Transport capacity, safety, settlement potential and actual trade are not demonstrated by geographic adjacency. The user subsequently requested a pre-NS004 20-year control; it is frozen in evaluation/nile-sahara-control-v1. NS004–008 remain the immediate priority; this is not an integrated release or calibrated simulation.

## Browser regression

The previous economics-lab CI controlled experiments passed, but the browser job failed because a new top-level import of the Node-only checkpoint codec reached browser JavaScript. NS003 replay now lives in `controller/nile-sahara-labor-lab.mjs`; the browser-safe shared fixture logic remains in `controller/economics-lab.mjs`. Static import graph audit and local fixture regression pass. Economics Lab controlled and browser jobs, integrated prototype browser tests, numerical engine tests and Pages deployment all passed for revision 4efedb9 (run 50958739239, 50958739268, 50958739262, 50958737066).
