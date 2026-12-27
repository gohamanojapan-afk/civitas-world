# Independent Africa watershed experiment — handoff

## Purpose and constraints
Extract Africa first, identify drainage divides, then select Nile/Sahara relevant catchments. Static geographic preprocessing may cover Africa; dynamic simulation only selected basins. Formal development and RAIN-ROAD remain paused. No core changes. Local-only licensed data must not be republished. Reuse existing models and geographic assets. Preserve conservation and nonnegativity. Work in small steps; estimate runtime, check at 1.5x and stop/diagnose at 2x.

## Plan
1. BASIN-01 Africa extraction (provisional, not verified).
2. BASIN-02 terrain, river and basin reference join. 02a Earth source retrieved; next verify Africa extraction.
3. BASIN-03 identify divides and compare terrain-derived drainage with HydroBASINS.
4. BASIN-04 map catchments.
5. BASIN-05 select Nile/Sahara relevant basins.
6. BASIN-06 connect water balance in independent experiment.

## Evidence and limitations
world/data/earth-v1.json successfully fetched and parsed: 29,136 land tiles, with id, lon, lat, ring, neighbors, areaKm2, elevationM, terrain, environment and regionId. No explicit continent label established. Earlier reported 5,802 (5,775 + 27) and Madagascar 109 are unverified; do not treat as measured counts. Sinai inclusion provisional. Define geographic mainland mask, connected components and boundary handling; record island policy and exact counts. ETOPO reference must be joined separately rather than assuming elevationM is audited ETOPO.
Existing world/data/hydro-links-v1.json, hydrography-v1.json, surface-fractions-v1.json retrieved previously. Natural Earth geometry only, not directed flow or discharge. 13 river-intersecting tiles in prior 457 scope, 10 Nile mainstem; modern canals separate. scripts/build-basins.py extracts HYBAS_ID, NEXT_DOWN, MAIN_BAS, ENDO, SUB_AREA, UP_AREA and tile center links. world/data/basins-v1.json returned 404; local archives not accessed. Existing local bundle CI 47800113263 verified 16,397 basins globally; not proof of current local availability. No new restricted data published.

## Prior independent work
NILE-WATER-02a commit 4f3bf2ca70d4702d43b7070e230bf3ffb59b405d; 02b c49c11ea2d4a2d87de4863a9293adc91a7458490; 02c river overlay and unit/flow audits pending. Previous map 14944c70c92751653ce5e2679e889d3bd81fb603. Prior migration experiment uses 457 tiles, 5x provisional road speed, M2 spare capacity, Nile founder hex:26433, 500 years, no trade. Do not change this baseline until water inputs audited.

## Next action
Re-read main instructions and latest CI; fetch Earth and terrain references, derive reproducible Africa mainland selection with explicit boundary/island rules and verify counts/area/connectivity. Save extraction recipe and summary. Then join river and local basin data if available; report missing data explicitly. No actual basin extraction or new hydrological simulation verified yet.
