# DIFF-04d independent speed sensitivity
Actual Python run using local refine.py and remote.py, same seed1729, 91 tiles, origin88 N20, 500y dt=.1, M2, fixed roads19. Ordinary travel time1, road time1/speed, budget1, D=.04/normalized travel time. Both reach and flux coefficient change; not isolated speed effect. Existing positivity safeguard retained. Runtime warnings suppressed during this run, prior overflow and timestep dependence deferred, not resolved. No core change.
CSV speed,pairs,N100,N200,N300,N400,N500,occupied500,cumulative_moved,remote_moved,max_residual
1,240,199.78,556.23,864.58,2024.96,3255.14,30,1446.732594,0,9.094947e-13
2,260,249.63,720.74,1246.67,2028.61,3164.09,34,2064.596193,332.017403,9.094947e-13
3,284,288.83,898.74,1473.02,2440.91,3695.12,43,2080.147818,482.479809,1.364242e-12
5,336,340.38,1105.91,1968.28,3387.66,4909.30,48,3446.271785,1040.137742,2.728484e-12
10,409,372.85,1143.58,2152.75,3557.03,5133.14,49,5679.891223,2371.456280,1.818989e-12
Minimum population zero all runs. Occupied means N>=1. Diminishing marginal endpoint gains at 5 to10, not proof of optimum; no road maintenance or calibrated costs. Next 04e spatial comparison. No executable archived here, no CI-specific test.