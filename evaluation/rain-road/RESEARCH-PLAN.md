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
Check unique IDs, reciprocal edges, connectedness, finite nonnegative rainfall, positive distances, balanced demand, finite positive D, pressure residual and flow divergence. Before numerical runs record expected time, 1.5x diagnostic and 2x stop, checkpoint and residual. Publish maps on Pages, record commit and CI status separately. Preserve main ecosystem, frozen controls and prior research. Current status: plan only; data extraction and numerical implementation pending. Next: stage 01 extract and validate actual references. No model CI or publication claimed.
