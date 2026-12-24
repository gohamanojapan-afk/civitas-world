# Phase 02 design decisions — 2026-12-02

> Current cross-domain design contracts, user-approved continuity and minimum sufficient complexity rules are in [ROADMAP.md](../ROADMAP.md), [WORK-INSTRUCTIONS.md](../WORK-INSTRUCTIONS.md) and their current [development state](../DEVELOPMENT-STATE.md). This file preserves the original geography/observer decisions and historical verification; later status is not inferred from the old headings.
Status: user-approved design, not implemented. Supersedes the earlier ~3000 geographic tile target in this new repository; original repository remains read-only.

## Geography and observer
Use real Earth coastlines, north-pole-centered azimuthal equidistant display, about 30,000 permanent land tiles. Never use hand-drawn continent approximations as authoritative geography. Preserve land/water fractions, island and strait connectivity; coastline rendering independent of simulation grid. Tile IDs and geometry remain stable within a world. Modern reference labels (continent, country/region, nearest representative city, natural region, river/mountain where supported) are separate from emergent CIVITAS names and political ownership. Do not fabricate missing labels. Searchable geographic dictionary and map navigation.

## Adaptive computational regions
User approved compact 3x3-equivalent regions, nominal nine tiles, range 1–12, roughly 3300 initial regions. Contiguous geography, terrain, watersheds, climate and transport connectivity inform grouping; do not merge across incompatible sovereignty or disconnected land merely to reach target size. Regions are computational abstractions, not political or geographic entities. Split/merge adaptively; conserve population, stocks, assets, debts, military and reserves; intensive variables use appropriate weighted aggregation. Exact thresholds and allocation methods pending model reconciliation. Permanent tiles retain physical geography and infrastructure references.

## Transport
User explicitly requires permanent tiles to be considered for road and railway construction. Route graph uses permanent tile adjacency and independent crossings, ports, bridges, tunnels and other infrastructure as applicable. Use actual spherical distances and terrain/technology constraints. Normal transport calculations may use cached aggregated region network (capacity, cost, time), invalidated by relevant infrastructure or region changes. Preserve routes across region split/merge. Coefficients pending original model reconciliation.

## Settlement observer
User requests visible development of settlements, towns and cities on the map. Proposed stage sequence: 集落 → 村 → 町 → 街 → 小都市 → 中都市 → 大都市; verify original approved thresholds before implementation. Distinct map symbols, size, labels and urban footprint; show road/rail/port connections as they arise. Settlements have independent stable IDs and tile locations; computational region changes must not move or erase them. Growth and decline should derive from simulation, not scripted timelines. Visual styling and exact thresholds remain provisional. No settlements have yet been initialized.

## Acceptance checks pending
Real geography including Mediterranean and straits; actual tile count; region contiguity and conservation; stable infrastructure and settlement IDs through split/merge; geographic labels and search; settlement stage rendering and historical transitions; runtime performance. No implementation or test completion claimed here.

## Observer update
User approved hexagonal visual style and board-game miniature settlements. Current observer implements decorative hex overlay only, not permanent hex geometry. Modern French cities are reference markers, not simulation entities. Existing world generator and save format retained pending true grid migration.

## R02D implementation
Frequency-100 icosahedral triangular mesh dual, 100002 global cells including 12 pentagons; land center sampling, stable IDs, initial contiguous BFS groups of up to nine. Actual land count and performance pending. Dynamic split/merge and coastal fractions not implemented. Legacy saves remain readable without migration. Environmental values remain synthetic.

## R02E visual layer
Procedural canvas board-game terrain miniatures (plain, hill, mountain, wetland) and seven city stages. Terrain uses provisional generated proportions; reference cities use illustrative size categories. No historical population thresholds or forest/farm state inferred. Legend is illustrative. No simulation advancement.

## R02F user-approved simplification
Terrain is color only; remove terrain miniature toggle and drawing. Cities use cached low-resolution pixel sprites. Cache base map across selection and city toggles; global terrain view draws coastline only. Preserve underlying geographic resolution. Startup generation remains a potential bottleneck; no measured mobile performance yet.

## Fixed Earth — user decision
All games use the same real Earth geography. Precompute permanent cell geometry, adjacency, land classification, area, baseline terrain and climate and initial computational partition outside the browser; version and store the resulting dataset in GitHub. Browser startup loads it rather than constructing the sphere or classifying land. Seeds affect dynamic history only, never geography or baseline environment. Dynamic environmental changes remain separate. Do not claim real baseline data until sourced and validated.

## R02G approved settlement symbols
Seven cached 48x48 sprites: tent, 1–3 wooden cottages, stone wall with 1–3 towers of increasing height. No windows, doors or decorative details. Shared sprites for map and legend; wall is a scale symbol, not evidence of actual fortification. Fixed Earth optimization remains separate and pending.

## R02H fixed Earth build
Offline Node generator and GitHub Actions build added. Candidate browser page loads precomputed data, no sphere construction. Baseline environment is fixed seed 42 synthetic data, not real measured climate. Activate only after generated dataset is verified. Existing public index remains unchanged until then.

## R02I arbitrary region zoom
Tap global map to center regional azimuthal projection at selected coordinates; zoom buttons and double click, global return. Regional tile rendering excludes distant centers. No new city data. Browser verification pending.

## R02J select then zoom
First tap selects a land tile and displays its information without changing scale. Subsequent tap on same tile zooms, even after a delay. Different tile changes selection. Native double-click handler removed to prevent duplicate zoom. Plus button supports selected tile from global view. Ocean tiles are not represented.

## R02K map modes and explicit zoom
Tap selects only; plus zooms around selected tile. Terrain mode colors provisional terrain categories worldwide; rivers not yet sourced. Population mode dark background and yellow reference city lights (16 French cities only, not actual population). Temperature labeled provisional annual mean estimate. No actual climatology or population introduced.

## R02L area rendering and pan
Global thematic land cells render spherical polygons with matching edge color and coastline clipping instead of dots. Population lights remain points. Regional pointer drag pans on release; 6 CSS pixel threshold separates selection from drag. No real terrain data added. Runtime and performance pending.

## R02M static global map images and directional controls
Build five fixed PNG backgrounds offline from fixed Earth; global view only blits selected image, with city lights and selection overlay. Regional drag removed; directional buttons move 180 canvas pixels per press. Candidate activation after PNG generation. Climate and terrain remain synthetic.

## Natural Earth physical map direction (user approved)
Use a real-world natural-color physical map as the fixed global terrain image, north-pole-centered azimuthal equidistant projection matching the existing selection coordinates. Prefer documented public-domain Natural Earth raster relief/land-cover source, reproject offline; preserve forest, desert, mountain relief, ice and water colors. No runtime reprojection. Separate visual raster from simulation tile attributes; do not imply synthetic tile elevation/climate is measured. Source provenance and geographic alignment must be verified before activation. Keep existing thematic modes and directional navigation.

## Approved GEO roadmap
GEO-01 physical raster; GEO-02 elevation/terrain; GEO-03 hydrography; GEO-04 climate; GEO-05 soils/vegetation; GEO-06 resources; GEO-07 connectivity; GEO-08 regions; GEO-09 integration. GEO-01 candidate uses Natural Earth 1 50m shaded relief and water raster, offline inverse projection matching existing D3 coordinates. Activation requires successful raster build and review. Source URL https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR_W.zip ; public-domain Natural Earth candidate, source archive SHA256 recorded by build.

## GEO-02 candidate
GEO-01 Pages deployment confirmed for a4ffae6a573a7b415c0f1c2334e49b89ee0264d6. GEO-02 uses NOAA ETOPO 2022 60 arc-second surface candidate, sampled at center and two radial positions per corner. Sidecar preserves tile IDs and records source SHA256; sample extrema are not exact extrema; coastal samples may include seabed. No terrain classification or baseline replacement until source and sampling validation. GEO-01 visual/browser review still pending.

## GEO-02 terrain candidate
ETOPO EPSG:9518 horizontal CRS verified; 29136 samples records and image integrity passed in run 46766034798; sidecar deployment 46766353625 succeeded. Offline candidate uses sample relief thresholds 200/600 m and mean elevation 1500 m, provisional game classification, not area fractions. Coastal/seabed risk is retained for every tile; negative samples trigger an explicit warning, not a water classification. Existing terrain fractions and geometry are untouched. Activation awaits candidate execution and UI verification.

## GEO-02 observer integration
Terrain candidate run 46766774997 and generated revision Pages run 46766805388 succeeded. Observer loads precomputed sidecar, validates ID coverage, uses reference terrain colors in regional view and displays sampled elevation/relief separately from synthetic simulation baseline. Global physical raster unchanged. No migration of saved simulation attributes. Browser test pending.

## GEO-03 hydrography candidate
GEO-02 observer deployment 46770044081 succeeded. Natural Earth public-domain 1:50m rivers/lake centerlines and lakes are candidate visual sources; archive SHA256 recorded. Offline conversion preserves source names and geometries, assigns stable source-derived IDs, and produces a separate transparent global overlay using the fixed north-polar projection. No flow direction, discharge, watershed membership or navigability inferred from these cartographic features. HydroBASINS/HydroRIVERS evaluation and tile association remain pending. Existing raster and IDs unchanged.

## GEO-03 source geometry repair
Run 46770708879 downloaded both archives successfully but failed on invalid river geometry. Candidate repair uses Shapely make_valid and retains only geometry components matching the source feature dimension; empty, unrepaired and duplicate geometries are excluded with row-level audit. No silent exclusions. Repair and coverage must be reviewed before activation.

## GEO-03 observer candidate
Run 46790794288 succeeded: 477 of 478 river features and 406 of 412 lakes retained; one empty river and six duplicate lakes excluded, audit recorded. Generated revision Pages run 46790847284 succeeded. Observer terrain mode composites cached global PNG and regional projected water outlines; other modes unchanged. Modern water features are reference only, including possible reservoirs. Regional geometry fetch is optional to preserve startup. Browser alignment and performance pending; tile links and flow topology not yet implemented.

## GEO-03 tile water links candidate
Observer Pages run 46791407772 succeeded. Offline spatial index intersects projected permanent tile rings with 883 cartographic water features in a north polar azimuthal equidistant CRS continuous across the antimeridian. All 29136 tile IDs retained, source hashes and unmatched feature IDs recorded. Empty links mean no mapped feature intersection, not absence of water. Projected straight segments approximate geographic curves; no water fractions, flow direction, discharge or navigability inferred. Execution and geographic spot checks pending.

## GEO-03 tile links result
Run 46791720467 succeeded: 29136 tiles, 4262 river-intersecting tiles, 1238 lake-intersecting tiles, all 883 features matched. Generated Pages run 46791767723 succeeded. Observer tile details use optional validated ID lookup and source names, explicitly distinguish unavailable from no mapped intersection. Browser tests and geographic spot checks pending.

## GEO-03 basin topology candidate
Tile detail Pages run 46792116076 succeeded. Candidate HydroBASINS v1c standard level 3 archives for nine regions; preserve HYBAS_ID, NEXT_DOWN, MAIN_BAS, ENDO, SUB_AREA and UP_AREA. Validate unique IDs, downstream references and absence of cycles; associate permanent tile centers by spatial intersection, retain missing and ambiguous matches. Level 3 chosen as coarse initial reference, not river-reach routing. Source URLs, coverage, license/attribution review and execution pending; no Antarctica coverage assumed. No simulation state changes.

## GEO-03 basin download correction
Run 46792306205 failed HTTP 403 on guessed individual archive URL. Official product page https://www.hydrosheds.org/products/hydrobasins links Africa standard archive at https://data.hydrosheds.org/file/hydrobasins/standard/hybas_af_lev01-12_v1c.zip (ZIP content type confirmed by web fetch). Apply corresponding continental filename pattern, extract only level 03 shapefile components, normalize field capitalization. Actual nine archive downloads and execution pending. Attribution: Lehner B., Grill G. (2013), Hydrological Processes 27, 2171–2186, doi:10.1002/hyp.9740. License review before final acceptance.

## GEO-04 independent climate candidate
User approved proceeding while HydroBASINS manual upload is deferred; run 46794066974 failed HTTP 403, Pages 46794065240 succeeded. GEO-03 remains incomplete. GEO-04 candidate WorldClim 2.1 1970–2000 monthly mean temperature and precipitation, 5 arc-minute grid, tile center sampling, missing values explicitly null. Annual mean is unweighted monthly mean, annual precipitation sum. Modern climatology reference, not ancient climate or dynamic weather. Source URLs and license review pending execution. Citation Fick & Hijmans (2017), International Journal of Climatology 37:4302–4315, doi:10.1002/joc.5086. No simulation baseline replacement or UI changes yet.

## GEO-04 climate map candidate
Monthly generation run 46796515356 and generated Pages run 46796597932 succeeded. Offline map builder validates permanent IDs, monthly ranges and annual aggregation, reports coverage and extrema, renders fixed 720px polar maps with gray missing cells. Tile polygons approximate coastlines; no simulation migration. Observer activation deferred until maps pass and source usage conditions reviewed.

## GEO-04 data licensing and replacement
User intends personal use initially. Public redistribution is a separate licensing question. See world/CLIMATE-DATA-MIGRATION.md for replacement procedure and release gate. Climate validation run 46797451211 and Pages 46797479956 succeeded; 28961 complete tiles, 175 missing. No additional climate data publication or observer activation pending permission review.

## GEO-05 reference contract
Separate immutable soil properties, modern vegetation reference and agricultural suitability from dynamic fertility and land use. Candidate sources SoilGrids, ESA WorldCover and FAO GAEZ; no license or source acquisition verified yet. Null means unknown. Initial executable contract validates all 29136 permanent IDs; no invented measurements and no publication of external data. Workflow validates locally without committing empty reference output. Future source adapters must record units, depth, period, provenance, license and coverage.

## GEO-05 SoilGrids candidate sampling
Source license CC BY 4.0 per https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html . Use geodata soil_world 30 arcsecond aggregated predictions, 0–5 cm, center sampling; not measured tile averages or historic soil. Four properties in physical units, null missing, range and ID checks, generated raster hashes and attribution. Workflow artifact only until coverage and units verified; vegetation and suitability remain null. Actual download success pending.

## GEO-05 soil candidate audit
Sampling run 46799354925 succeeded, artifact 15565322890. geodata soil_world documentation confirms pH, g/kg, percent units and CC BY 4.0 (https://rspatial.github.io/geodata/reference/soil_grids.html). Independent artifact audit checks Earth hash, permanent IDs, ranges, joint coverage, texture closure (1 percentage point tolerance, fail rather than normalize), missing fields and license metadata before committing candidate. Geographic spot checks, observer and dynamic fertility remain unverified.

## GEO-05 modern land cover exploratory adapter
Soil audit and publication succeeded; 25620 complete tiles, 3516 incomplete. Separate modern land cover candidate workflow probes geodata landcover API. Source identity, classification, year, license and API signature must be verified against actual output before accepting or publishing; proposed IGBP mapping is provisional and must not be used if source differs. Artifact only, no automatic commit. Modern anthropogenic cover is not historical potential vegetation.

## GEO-05 land cover correction
Run 46805720900 failed because landcover(var,path) requires var. Installed package help identifies ESA WorldCover 2020 v100, CC BY 4.0, 30 arcsecond class fractions, DOI 10.5281/zenodo.5571936. Replaces provisional MODIS classification entirely. Sample eleven class rasters sequentially; preserve raw values pending scale/closure audit. No historical vegetation inference, no automatic publication.

## GEO-05 land cover audit
Run 46806253133 succeeded, artifact 15568782669. All eleven class fractions sampled in [0,1], 26571 complete, sum extrema 0.9999999519059202 and 1.0000000487780198. Independent audit checks exact IDs, Earth hash, class keys, license metadata, range and closure tolerance 1e-6; no normalization. Joint complete soil/cover count recorded. Separate landcover-v1.json, modern reference only, center sample not whole tile fraction. Geographic and browser verification pending.

## GEO-05 thematic map candidates
Independent land cover audit and Pages succeeded, 26571 complete cover, 25398 joint complete soil and cover. Precompute 720x720 north polar maps for soil pH (3.5–9.5 ramp), SOC (0–100 g/kg ramp, clipped display only), modern cover (fraction-weighted RGB). Missing gray, ocean existing blue. No dynamic fertility inference. Image generation and visual/browser validation pending.

## GEO-05 observer integration
Map build 46808573507 and Pages 46808598569 succeeded. Three new fixed global map modes, regional matching palette, optional independent reference fetch with ID/range validation, selected tile details and missing labels. Legacy regional reference unavailable. Modern land cover and soil remain separate from fertility. Browser runtime and visual verification pending.

## GEO-06 resource reference contract
Separate occurrence evidence from discovery, extraction and reserves. Unknown coverage is not absence. Provisional commodity vocabulary and executable empty-contract validation; no fabricated deposits. See world/RESOURCE-REFERENCE.md. No approved simulation model changes. GEO-05 browser validation remains pending.

## GEO-03 HydroBASINS Release source (2026-12-03)
User uploaded nine standard continental v1c ZIP archives (af ar as au eu gr na sa si) to https://github.com/gohamanojapan-afk/civitas-world/releases/tag/hydrobasins-v1c . Confirmed release asset metadata (files, lengths, IDs) and existing GEO-06 HEAD e1b786d. Replaced blocked 403 source URLs in GEO-03 Action with direct GitHub Release asset downloads, preserved deterministic Level-3 extraction and all existing validation gates, and switched the output to a small validation-summary artifact. **No basin geometry or derived basin-tile dataset is published by this workflow** until redistribution permissions are clarified. The raw ZIPs are themselves attached to a publicly visible Release; this is a separate licensing matter requiring review. Product documentation: https://www.hydrosheds.org/products/hydrobasins (free use, distinct license agreement governing redistribution); HydroSHEDS terms https://www.hydrosheds.org/terms-of-use . Attribution: Lehner B. and Grill G. (2013), doi:10.1002/hyp.9740 . Level-3 geographic and browser checks remain unverified.

## GEO-03 Level 3 result and Level 6 comparison
Run 47025669423 succeeded; 292 basins, 26455 matched permanent tiles, 2681 unmatched, zero ambiguous, all 292 terminal. Level 3 does not provide usable downstream edges at this resolution. Parameterize extraction and test Level 6 using the same nine archives; require nonzero downstream edges, preserve missing/ambiguous links, validate cycles and references. Summary artifact only; no derived data publication pending redistribution review. Level 6 is an exploratory resolution, not final model selection.

## GEO-03 user decision 2026-12-03
Level 06 approved subject to validation. Current purpose personal experimental Web testing; future commercial/distribution review recorded in world/GEODATA-LICENSE-MEMO.md. Public access and personal purpose are distinct; no permission assumed.

## GEO-03 Level 6 graph audit
Run 47026143483 succeeded: 16397 basins, 11248 downstream edges, 5149 terminals, 26455 matched tiles, zero ambiguous. Pages 47026518856 succeeded. Add independent topological ordering, terminal assignment, tile membership and synthetic unit tracer conservation test. No real discharge inferred; summary only, no derived dataset publication. Geographic checks pending.

## GEO-03 independent audit result / GEO-06 source probe
Run 47027189468 succeeded; 11358 basins contain tile centers, 2681 unmatched tiles, synthetic tracer conservation passed. Pages 47027187521 succeeded. Geographic and observer integration pending. GEO-06 probes candidate USGS MRDS CSV ZIP URL; official page could not be retrieved during review, so URL, identity and license remain unverified. Report archive hash, table names, headers and row counts only; no resource records published or mapped until source and schema verified.

## GEO-06 MRDS source profile
Run 47027512206 succeeded; 304632 rows, zero malformed, archive SHA256 31be4baaa86b082787bc74989146183db21badf7157db39b3f0a6fe0b38a5477. USGS official service https://energy.usgs.gov/arcgis/rest/services/Hosted/Mineral_Resource_Data_System/FeatureServer/0 confirms worldwide occurrence data but incomplete non-US coverage and potentially outdated operational information. Profile actual commodity strings, coordinates, duplicate IDs and country counts before mapping; no guessed token delimiters or reserve estimates. Exact archive redistribution terms still pending. Summary only.

## GEO-06 primary occurrence linking candidate
Profile run 47027792040 succeeded. US 266599/304632 records; 19 invalid coordinates, no duplicate/missing IDs. USGS service explicitly describes incomplete non-US coverage. Use primary commodity exact tokens for nine provisional mineral categories, exclude processing plants, retain unmatched/ambiguous counts, no nearest-land snapping. Secondary/tertiary interpretation and energy sources deferred. No count-to-stock conversion; no published occurrence dataset. Projected ring intersection is a candidate requiring geometry and geographic validation.

## GEO-06 projected polygon repair
Run 47028061158 failed at hex:44068 validity/area assertion. Pages 47028059722 succeeded. Repair invalid projected polygons locally with make_valid, retain polygonal parts only, require valid positive area, record repaired IDs and reasons. Do not change permanent tile geometry or IDs. Geographic accuracy and repair impact require review; no nearest-land fallback.

## GEO-06 reject projected result; spherical containment candidate
Run 47028702385 technically succeeded but geographically failed (34 repairs, 130373 ambiguous, one linked tile). Do not use outputs. Replace projected polygons with spherical convex ring halfspaces, candidate search using 12 nearest land centers, require actual containment (no snapping), validate every center uniquely belongs to its own ring, convexity, record accounting and minimum plausible spread. Candidate count and thresholds provisional diagnostic guards, not model parameters. If ring schema fails, inspect geometry generation before changing Earth. Earlier projected map and hydro links require separate review; no change to permanent IDs.

## GEO-06 spherical result and reusable index
Run 47029266115 passed 29136 center checks, 4706 linked tiles, zero ambiguous, 2791 unmatched. Extract reusable spherical_tiles module; generate nine diagnostic center-dot maps locally in CI, no publication or map artifact pending license review. Verify per-tile commodity count conservation. Center dots show occurrence evidence only, not reserves or absence. Sandbox is independent; preserve its files and continue geography work. Candidate search completeness and geographic spot checks remain pending.

## GEO-06 energy source candidate
MRDS diagnostic maps and shared index run 47030284295 passed; Pages 47030282518 succeeded. USGS World Total Petroleum System Summary Result Data (DOI 10.5066/P9CV5L0E) public catalog describes geological petroleum systems, not confirmed field points or tile reserves. Probe official XML metadata and hash; inspect distribution links and units before ingestion. Coal source remains unresolved. No offshore snapping, no reserve allocation, no Sandbox changes.

## GEO-06 petroleum metadata fallback
Run 47047260802 failed HTTP 403; Pages 47047256585 succeeded. Official USGS catalog https://data.usgs.gov/datacatalog/data/USGS%3A60c3b391d34e86b93897ee35 confirms DOI and public-domain label for this specific dataset. Try ScienceBase JSON item endpoint using catalog identifier as candidate, require matching ID/title and distribution files. Endpoint identity and accessibility remain unverified until CI succeeds. No resource values inferred.

## GEO-06 province GIS candidate
Run 47047547706 succeeded, Pages 47047545702 succeeded; TPS item only JPG/XML. Separate USGS DOI https://doi.org/10.5066/P9RMSU2R lists WEP_PRVG.SHP and DBF/SHX/PRJ, EPSG:4326 multipolygon. Resolve DOI and inspect ScienceBase inventory in CI. Province boundaries are not oil/gas deposits; no resource allocation. PRIO PETRODATA v1.2 is a separate deposit polygon candidate, license and acquisition pending.

## GEO-06 assessment service fallback
Run 47048240327 failed because ScienceBase files array contains only thumbnail; shapefile extension is separate. Pages 47048238600 succeeded. Use distinct USGS operational assessment service https://services.arcgis.com/v01gqwM5QqNysAAi/ArcGIS/rest/services/World_Petroleum_Assessments/FeatureServer layers 1 continuous and 2 conventional; fetch IDs and batches of 50 polygon features in EPSG:4326, validate counts and geometry type, retain summary only. Not the 2000 archive, not proven reserves. License and spatial validity pending.

## GEO-06 assessment province center links
Run 47053910125 passed 80 continuous and 282 conventional polygon records; Pages 47053907401 succeeded. Official service describes assessment geography, not deposits. Candidate EPSG:4326 point intersection uses permanent tile centers, records repairs, unique feature IDs and coverage counts. Geographic planar interpretation and antimeridian crossing require separate audit before acceptance. No offshore snapping, stock assignment or derived publication.

## GEO-06 coal candidate
Petroleum run 47054399450 passed; Pages 47054397741 passed. GEM Global Coal Mine Tracker https://globalenergymonitor.org/projects/global-coal-mine-tracker is modern mine evidence, not geological coalfield coverage. Probe third-party ArcGIS April 2023 upload, provenance/license unverified; summary only. Use spherical index, retain unmatched/ambiguous, status counts and hashes; no stock or historical mine assumptions. Official current GEM download preferred for final acceptance.

## GEO-06 integrated evidence contract
Coal run 47054804129 passed 4300 records, 4278 linked, 22 unmatched, 818 tiles, zero ambiguous. Pages 47054801706 and latest engine HEAD Pages 47055611109 passed. Keep mineral occurrence, modern coal mine and petroleum assessment province evidence separate. Empty arrays mean not loaded, not absence. Contract-only CI generation, no derived publication. Source-specific IDs, provenance, license, coverage and antimeridian audit required before population; oil/gas distinction unresolved. No engine or Sandbox edits.

## GEO-06 local integration
Contract run 47055817814 and Pages 47055815450 passed. Export source-specific record links locally, rerun all three adapters in one CI job, verify Earth SHA, unique point IDs and province/tile pairs, exact link conservation. Coverage remains unknown. No upload of integrated data, no stock estimates, no engine or Sandbox changes. License and geographic audit pending.

## GEO-07 land topology candidate
GEO-06 integrated run 47056996462 and Pages 47056994816 passed; mineral 130373 links, coal 4278, petroleum 14568. GEO-06 acceptance still pending licensing, geographic audit, evidence semantics and observer. Reuse original Earth mesh neighbor IDs from scripts/build-earth.mjs and world/hex-grid.mjs; filter to existing land centers, require reciprocal adjacency, unique edges, great-circle distances (6371 km radius), connected components and exact node/edge accounting. Missing land neighbors identify coastal candidates only, not verified ports. 200 km upper bound diagnostic guard, not travel coefficient. No maritime routes or movement cost inferred. Local CI output only pending audit.

## GEO-07 physical edge enrichment
Run 47058877469 and Pages 47058875588 passed: 29136 nodes, 83011 edges, 93 components, 3943 coastal candidates, 30 isolated. Attach signed endpoint elevation difference, dimensionless mean gradient, endpoint relief/class, negative sample flag and provisional shared river IDs. Reverse direction negates gradient; shared river does not prove crossing or navigability. Terrain samples may include seabed; hydro links geographic audit pending. No travel cost coefficients assigned. Exact IDs and source hashes required; local CI only.

## GEO-07 water-center topology candidate
Physical edge run 47059994260 and Pages 47059992476 passed. Reuse sphericalGrid(100), verify all existing land IDs, coordinates and neighbor sets before deriving complement water-center nodes. Reciprocal water edges, shore transitions, components, distance and node accounting; verify 3943 coastal candidates. Complement includes potentially omitted small land and inland water; not verified ocean or navigability. No new permanent land IDs, no travel coefficients, no engine/Sandbox changes. Local CI only.

## GEO-07 multimodal geometric route audit
Water run 47060482181 and Pages 47060480365 passed: 70866 water candidates, 208198 water edges, 8791 transitions, 19 components. Combine 83011 land edges with water and transitions, assert 300000 unique edges and 100002 nodes (icosphere Euler topology). Dijkstra distance-only diagnostic: within-component land route, cross-component land failure, multimodal success and reverse distance symmetry. No gameplay travel cost, port access or navigability assumption. Local CI only; no engine/Sandbox changes.

## GEO-08 existing region partition audit
GEO-07 run 47065544110 and Pages 47065542034 passed. Audit existing region partition before replacing it: exact tile ownership, connected membership, approved size 1–12, area conservation, aggregated region adjacency with underlying tile-edge counts. Preserve existing region IDs and permanent tile graph. Local candidate only; compactness, terrain/watershed/climate-aware grouping, sovereignty and adaptive split/merge stock conservation pending. No model coefficients or state migration.

## GEO-08 compactness and split geometry audit
Run 47067639428 and Pages 47067637786 passed: 3405 regions, 3162 nominal nine-tile regions, 8862 region edges, 35499 cross-region tile edges. Measure internal/boundary mesh edges and maximum center distance; test connected singleton removal and recombination for every non-singleton region with area conservation. Diagnostic only, no live partition mutation or dynamic stock allocation. No compactness threshold invented. Climate/watershed-aware grouping and sovereignty/stock contracts pending.

## GEO-08 stock conservation fixture audit
Compactness run 47088665567 and Pages 47088662519 passed, 3303 split geometry tests. Repartition candidate checks exact membership, connectivity, size and identical sovereignty; aggregate synthetic integer tile-owned population, food, assets, debts, military and reserves before/after split and merge. Reject mixed sovereignty. Fixtures only, not authoritative model fields or allocation rules for region-owned stocks. No live state migration, no engine or Sandbox changes.

## GEO-08 transport aggregation audit
Stock fixture run 47091469897 passed; successor Pages 47091610588 passed. Rebuild region adjacency after simultaneous connected splits, count every permanent land edge exactly once as internal or crossing, restore original ownership and require exact graph equality. Geometry only, not live infrastructure, costs or capacity. No engine changes.

## GEO-09 integrated reference audit
GEO-08 transport run 47092324374 and Pages 47092325558 passed. Audit existing six tile reference datasets against exact permanent Earth IDs and declared Earth hash when present; record file hashes and sizes, check six precomputed PNG headers and dimensions. Structural only, no license clearance, pixel alignment, browser performance, live model integration or new publication of restricted datasets implied. GEO-08 geography-aware grouping and authoritative stock migration remain pending.

## GEO-09 reproducible identity and transfer size diagnostic
Run 47092662339 and Pages 47092663800 passed. Record local manifest of observed file hashes and exact tile identity checks; do not retroactively assert source provenance. Measure deterministic gzip sizes as diagnostic, not actual HTTP transfer or browser timings. No new public data or runtime changes.

## GEO-09 projection coordinate diagnostic
Gzip run 47093322085 and Pages 47093320509 passed. Check all tile centers and ring vertices against common north-polar azimuthal equidistant projection bounds, poles and antimeridian continuity. This is not a raster pixel alignment or browser rendering test. No UI changes.

## GEO-09 soil map interior pixel audit
Projection run 47093748467 and Pages 47093747245 passed 233085 coordinates. Independently reconstruct tile ownership raster and compare soil pH and carbon map interior pixels against reference values and documented palettes; exclude polygon boundaries. No claim of independent geographic ground truth or browser alignment. No UI changes.

## GEO-09 landcover pixel audit
Soil pixel run 47094493432 passed; successor Pages 47094703868 succeeded with unchanged audit script. Verify eleven-class weighted palette and missing-data color against existing raster interior pixels. Modern reference only; no historical vegetation or browser alignment claim.

## GEO-09 climate pixel audit
Verify existing annual temperature and precipitation raster interior colors against tile references and documented palettes. No new climate data publication, license clearance or browser alignment implied.

## GEO-09 hydrography raster audit
Climate pixel run 47095946765 and Pages 47095944254 passed. Reconstruct retained 477 rivers and 406 lakes using documented projection, line colors and polygon hole masks; compare all RGBA pixels. Reproducibility check only, not geographic ground truth or browser overlay alignment. No source data or runtime changes.

## GEO-09 semantic reference regression
Hydrography raster run 47096505616 and Pages 47096503965 passed. Check tile hydrography references against feature IDs and kinds, duplicates and coverage; check annual climate aggregation and missing value propagation. This does not establish geographic accuracy or license clearance. No runtime changes.

## GEO-09 read-only geography reference adapter
Semantic run 47097065105 and Pages 47097062940 passed. Candidate adapter indexes six existing reference datasets by exact permanent tile IDs, returns detached copies, rejects unknown IDs and returns null for unavailable datasets. Caller owns input datasets and must not mutate them. No engine wiring, state migration, implicit missing-value substitution or new data publication. Model-specific units and eligibility remain subject to approved contracts.

## GEO-09 reference snapshot isolation
Adapter run 47097629404 and Pages 47097626642 passed 174816 reads. Clone reference rows at construction as well as on retrieval to isolate caller input mutations; test nested arrays, null preservation and duplicate rejection. Additional memory cost not benchmarked. No engine or UI wiring.

## GEO-09 reference performance diagnostic
Snapshot isolation run 47098555748 and Pages 47098553657 passed. Measure adapter construction, full reference traversal, heap and RSS before/after construction in Node CI with explicit GC. No arbitrary performance threshold; not a browser or smartphone benchmark. No runtime changes.

## GEO-09 scalar reference lookup
Benchmark run 47102407553 and Pages 47102406852 passed: Node build 411ms, full reads 459ms, heap delta 55.1MB. Add scalar-only field lookup avoiding row cloning; preserve input snapshot isolation and existing detached-copy API. Reject object fields, preserve null, no implicit defaults. This improves potential allocation overhead but does not reduce snapshot memory. Browser and mobile measurements pending.

## GEO-09 retained reference memory diagnostic
Scalar run 47102775746 and Pages 47102774562 passed. Measure retained heap after releasing caller-owned source objects in an isolated Node process, then verify all reference IDs remain readable. No browser integration or memory reduction claim before results.

## GEO-09 sequential reference loader candidate
Retained memory run 47103878814 and Pages 47103877177 passed. Add sequential asynchronous dataset loader, preserve snapshot isolation, exact IDs, scalar and detached copy APIs. Full equivalence test; per-dataset identity sets add overhead, peak memory benefit not measured. No browser wiring.

## GEO-09 shared identity index
Sequential equivalence run 47104184144 and Pages 47104182807 passed. Both loading paths now use one permanent ID set per adapter and common index construction and lookup code. Removes redundant per-dataset identity sets, preserves snapshot isolation. Memory benefit not measured; no runtime wiring.

## GEO-01 browser smoke verification
Shared identity run 47143933882 and Pages 47143931784 passed. Add independent Chromium smoke test for desktop and mobile viewport, startup, permanent tile selection, zoom/pan, map layer controls and seed regeneration. Local HTTP server in CI; external CDN dependencies retained. Not physical smartphone or deployed URL testing. No observer changes.

Browser run 47144561598 failed during Chromium installation on Ubuntu 26.04, before application testing; Pages 47144558649 passed. Pin Ubuntu 24.04 and update Playwright to 1.56.1 (previous install reported a high-severity advisory). Retest pending; no application changes.

## GEO-01 save/restore acceptance
Browser run 47145023496 and Pages 47145021649 passed. CI startup 653ms desktop and 565ms mobile viewport, not device measurements. Extend browser test to compare all permanent tile identities and regions with fixed Earth after seed regeneration, download save, regenerate another seed, restore and compare full saved state. No observer changes. Retest pending.

## GEO-02 terrain reference browser acceptance
GEO-01 save/restore run 47147626595 and Pages 47147622566 passed in both viewports, all 29136 permanent identities and complete saved state. Startup 787/736ms in CI. Extend browser acceptance to compare selected tile ETOPO sample elevation, relief, estimated class and seabed warning against terrain sidecar. No model state or observer changes; land-only sampling and full geographic acceptance remain pending.

## GEO-03 local basin reference integration
GEO-02 browser 47285181665 passed; successor Pages 47291165205 passed with identical relevant blobs. Add read-only local Level 6 basin lookup, explicit unmatched/ambiguous status, downstream terminal lookup, exact permanent tile coverage and full dataset regression. No basin data publication or model wiring. CI pending.
