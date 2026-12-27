# DIFF-04c-3 independent reproduction
Main model and formal roadmap unchanged. Re-executed existing local remote.py/refine.py on 2026-12-27. Baseline checkpoint and DIFF-04a reachability apply: origin88, 19 road edges, 336 reachable unordered pairs. Remote coefficient .04*5/shortest integer travel time (ordinary edge5, road1, budget5). Local demography uses old K, migration uses old K minus post-demographic N, investment updated before migration. Simultaneous source and destination caps; safety factor 1-8 machine eps, subtract outgoing before adding incoming, clamp tiny negative to zero. No new model state.

500y remote endpoints, reproduced:
|dt|M2 N|M2 occupied >=1|M3 N|M3 occupied >=1|
|---|---|---|---|---|
|.1|4909.30|48|1765.86|12|
|.05|4371.08|48|1765.74|12|
|.025|4291.77|47|1765.68|12|
|.0125|4216.63|47|1765.64|12|
Maximum per-step migration residual 2.7284841053187847e-12, minimum population zero. Overflow warning in division during flux limiting reproduced; unresolved. M3 cumulative migration at finest dt 1.6370683342041732, remote .9227112429150799. M2 not converged. Continuous fractional population seeds and source cap may cause sensitivity; investigate rather than assume. Prior 04b seven-tile results not rerun in this turn; not certified. Prior 04c original unrefined results not rerun here. Local scripts not archived in this commit; record is numerical checkpoint, not standalone executable. Next: safe capped ratio, diagnose source cap and capacity timing separately, preserve model until evidence; then 04d sensitivity. No production or Pages changes.