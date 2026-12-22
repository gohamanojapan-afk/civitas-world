# Civitas: Nile–Sahara — first playable release

## Product goal
The first development goal is a playable civilization-observation simulation limited to the 457-tile connected Nile–Sahara regional geography. Preserve the global engine and permanent tile identities; this is a bounded scenario, not a replacement for the global world. The old 203-tile selector in scripts/test-nile-sahara-merchant.mjs remains the historical reference: 197 local cells and six external global origins. NS002 retains the 197 local cells, excludes the six external origins, and adds all 260 eligible tiles inside the geographic envelope. The previous 216-tile shortest-path sample is a comparison, not the release. No preselected roads. See NILE-SAHARA-SCOPE.md and world/scenarios/nile-sahara-release-v2.json.

The player observes emergent settlements, labor, trade, wealth, housing and institutions over generations. No scripted requirement that desert settlements survive or that a specific civilization wins.

## Development order
1. Small controlled fixtures: funded labor demand across farming, mining, craft and transport; wages in goods or food, seasonal work, travel, return, remittances, household savings and conservation.
2. Localized habitable land, water and agricultural suitability, provisional inputs explicitly labeled; dynamic development, maintenance and climate effects. Record future real-data calibration separately.
3. Household consumption and housing construction/improvement, actual material and labor costs, food preservation and climate exposure; ownership, rental supply, affordable housing and migration decisions.
4. Merchant trade, transport, productive investment and local specialization; actual funded transactions and inventory accounting.
5. Integrate the above in the 457-tile scenario, inspect failure modes and compare deterministic seeds. No forced settlement rescue or artificial purchasing power.
6. Playable observation UI: map, time controls, tile and settlement inspection, population and economic histories, flows of workers and commodities, household and enterprise indicators, event log and save/reload.
7. Long-run stability, conservation, deterministic replay, performance and browser tests before first release.

## Later extensions
Political factions, stakeholder-specific reputation, landlords' social influence, cultural institutions, climate history and full-world expansion remain compatible with the first release; detailed scope is not yet fixed.

## Open decisions
Historical calendar, calibrated population distribution and explicit upstream hydrological boundary inputs; player intervention versus observation-only; initial historical technology; real geographic data sources. Do not silently treat provisional values as measurements.

## Acceptance
A user can launch the bounded scenario, advance time, inspect why settlements grow or decline, follow real labor and commodity flows, save and resume, and observe multiple distinct outcomes without requiring the full-world simulation. Controlled tests precede integrated experiments.
