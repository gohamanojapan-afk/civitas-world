# DC004b/c — local habitat patches, matched 5-tile experiment

Original v1 sample files and engine remain unchanged. Run `node scripts/run-dawn-habitat-patches.mjs`.
The new controller calls the same DC001–004 ecology kernel (guild coefficients, feeding, births, deaths, seasonal regrowth). Five original tile habitat records from v1, 300 years, quarterly, seed 42, opening-scale arms 0.5/1/2, no humans or movement; 15 localized runs plus three hypothetical-oasis runs (5,400 tile-years). The scale factors and RNG seed are matched, not the initial headcounts or individual random draws: the same initialization rule is now applied per patch, with unique patch IDs.

## Area accounting and local resource conditions
- A river-bank footprint uses v1's provisional 4% of land area, lake margin 1%; if both present, river takes priority, not both. Grass/browse split 65/35. Subtract from existing forage footprint; remaining rain-fed vegetation is partitioned with no river/lake water bonus. If footprints would overlap above total land, dry areas are reduced proportionately. Forbs overlap grass; no additional land created.
- Remaining land is inactive for this ecology model, not automatically real barren land (it can include excluded modern cropland). Each patch has its own vegetation stocks, local water suitability, regeneration and animals. Water is a suitability proxy, not a conserved volumetric stock; quarterly rain cycles repeat.
- The prey encounter-density and predator reproduction territory terms now use the local patch area instead of the whole tile. This treats patches as closed foraging/home-range areas. Real predators may range across several patches, including inactive land; DC005 must model movement and accessible area. No movement within or between tiles yet, no recolonization. No actual patch coordinates or oasis inventory.
- Habitat footprint and parameters remain provisional. No new external geographic data, no climate-change or land development yet.

## Year 300 (scale 1; all three same-seed initial-scale arms yielded identical counts)

| Tile | Forage patch km² | Hare v1→patch | Gazelle v1→patch | Wild bovid v1→patch | Fox v1→patch | Lion v1→patch |
|---|---:|---:|---:|---:|---:|---:|
| Nile delta | 221.25 | 7369→61641 | 11819→10458 | 2543→2472 | 162→19 | 0→0 |
| Nile valley | 533.21 | 9950→43665 | 34651→7476 | 102→1840 | 299→24 | 101→0 |
| Northern dry margin | 303.22 | 9815→31417 | 9627→8973 | 0→0 | 194→32 | 0→0 |
| Sahara semi-desert | 77.93 | 2610→4190 | 0→0 | 0→0 | 37→0 | 0→0 |
| Waterless desert | 0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |

Nile valley: river-bank 224.24 km²; rain-fed 308.98 km² has local water index 0.0042 instead of whole tile 0.6542; no animals establish there. Plant capacity decreases from about 8.65m kg to 4.58m kg proxy. The northern dry margin has exactly the same total plant capacity as v1, but predators now use a 303.22 km² local footprint rather than 5513.17 km². The loss of predator abundance and rise of hare abundance are sensitive to territory and encounter assumptions; these are **not** calibrated sustainable abundances. In particular a closed single patch may underestimate mobile large carnivores and overestimate prey density. Do not use these counts for human genesis before DC005 and calibration.

## Explicit counterfactual: 0.1% hypothetical oasis
In the waterless tile, assign 4.804 km² (0.1% of 4803.976 km² land) of existing residual area to a hypothetical oasis. Provisional local water-index bonus 0.85, quarterly moisture bonus 25 (same regrowth proxy as river); no real oasis claim. The rest remains empty; year 300 yields 1279 hare, 215 gazelle, 49 wild bovid, 0 fox, 0 lion. This demonstrates the nonlinear effect of small localized water access, not realistic densities. Without the hypothetical oasis the same tile remains empty.

## Evidence
history.csv: every patch (including zero stocks) at years 0–300, plant kg proxy and integer headcounts, 11,739 records. summary.json: the original control outcomes, all localized arms and their patch habitats, initial/final stocks, last 100 years, birth/death accounting, baseline and history hashes. No old baseline files changed.
Tests: `node --test engine/tests/dawn-habitat-patches.test.mjs engine/tests/dawn-ecology.test.mjs`. No economic or UI integration.
