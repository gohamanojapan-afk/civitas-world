# RAIN-ROAD — independent research

Main ecosystem development remains paused and unchanged. User-approved exploratory target: emergent long-distance roads on existing Nile/Sahara 457 tiles, then regional aggregation and local ecosystem coupling. No imposed trunk.

## Eight provisional stages
1. Extract actual scope, rainfall, coordinates, adjacency; map and validate 457 nodes/1255 undirected edges.
2. Implement isolated Physarum solver; local conservation and stability tests.
3. Run full graph from uniform conductance; map evolution.
4. Sensitivity to reinforcement, decay, initial conditions and numerical step.
5. Compare all-pairs travel cost, road length, connectivity, detours and maintenance proxy against uniform network.
6. Aggregate into nonoverlapping approximately seven-tile regions, representative central node; sum residual demand.
7. Compare aggregate and full graph, runtime, spatial loss and access cost.
8. Design ecosystem interface using residual emigration/immigration demand, without changing core.

## Inputs and baseline
Existing world/scenarios/nile-sahara-scope-v2.json, world/data/earth-v1.json (id, neighbors, lat, lon, areaKm2), world/data/climate-v1.json (annualPrecipitationMm via runtime). W3-33 historical audit e368180807a8f188e5b5b238755dc12a866665f8 reports 457 connected, 1255 edges, WorldClim rain 0–110 mm, area-weighted mean 17.3086 mm, complete monthly coverage. Not yet independently extracted. Use unweighted mean for b=(meanR-R)/meanR so sum b=0; positive means source. Distances only; no river, elevation, vegetation or animals. D uniform positive initially. Q=D/L*(p_i-p_j); divergence=b; pressure gauge fixed. Candidate adaptation dD/dt=f(abs(Q))-D with positive numerical floor, parameters provisional. Record floor sensitivity. Only D evolves. Demand is dimensionless proxy, not animal flux. No claim of global all-pairs optimum. Rainfall excludes upstream Nile supply. No simultaneous opposing OD flows in baseline; later compare OD sampling. Region aggregation may cancel inaccessible local demand; test explicitly.

## Validation and budget
Check unique IDs, reciprocal edges, connectedness, finite nonnegative rainfall, positive distances, balanced demand, finite positive D, pressure residual and flow divergence. Before numerical runs record expected time, 1.5x diagnostic and 2x stop, checkpoint and residual. Publish maps on Pages, record commit and CI status separately. Preserve main ecosystem, frozen controls and prior research. Current status: stage 01 data audit passed via connector; reproducible extractor committed (a30e36bacfdb266ea70ada43015bafb43708c27e), script execution/CI not yet verified. Next: stage 02 isolated solver and tests. No model CI or publication claimed.

## Stage 01 — archived input recovery
Reused existing W3 derived public-repository artifacts, not the large global climate files: `evaluation/dawn-parameter-lab-v1/real-lateral-map.json` (787b8851667c08a5da6f795c13dbbab544b27dc9) and `real-lateral-links.json` (3f1adcc658756012e228fd46e5b95c19401e5707). W3 map script sums monthly precipitation. Independent connector audit: exact scope ID set match, 457 unique nodes, 1255 unique positive-distance edges, all 457 connected, geometry and all 3 rainfall arms agree by ID. Rain min/max 0/110 mm, arithmetic mean 17.38512035010941 mm, area-weighted mean 17.30863406591099 mm (matches W3-33), 15 zero-rain tiles. Reuse archived derived values; no raw dataset copied. Extractor `extract.mjs` added. Direct audit executed; extractor itself and solver not yet run by CI. Remaining limitation: not a fresh climate-file extraction; archival source paired with current scope by ID.
