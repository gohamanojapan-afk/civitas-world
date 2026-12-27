# DIFF-04a — highway reachability on independent 91-tile prototype
2026-12-27 JST. Independent from production and formal roadmap, based on [checkpoint](2026-12-27-independent-91-settlement-checkpoint.md) and [diffusion](2026-12-27-independent-91-population-diffusion.md). User approved distance-aware migration. Only reachability computed; not demographic migration. Existing water, ecology, civilization and road generation unchanged.

## Method
91 axial hexes q=-5..5 outer, r=-5..5 inner, abs(q+r)<=5. 1-based IDs. Neighbor distance max(abs(dq),abs(dr),abs(dq+dr))=1. Fixed 19 undirected road edges: [[46,57],[57,66],[66,74],[74,82],[82,88],[6,12],[12,19],[19,27],[27,36],[36,46],[9,17],[17,26],[26,36],[43,44],[44,45],[45,46],[71,72],[72,73],[73,74]]. Normal edge time 1, road time .2, trip budget 1; illustrative speed ratio 5, not a calibrated inference from prior diffusion coefficient. All road tiles permit entry/exit; no extra IC variable, pass-through unrestricted by spare capacity. R0 no roads and R1 neighbor-only road acceleration have identical reachable destination sets; R2 allows all shortest paths within budget. Exclude self. Integer times 5 and 1, budget 5, Floyd-Warshall once, O(V^3), 91^3=753571 relaxations, measured JS core loop 88 ms (single run, not calibrated benchmark). For 457 tiles prefer truncated Dijkstra from each node. Cache until roads or travel parameters change. No new dynamic state variables. 
## Results
{
  "edges": 240,
  "roads": 19,
  "normal": [
    81,
    82,
    87,
    89
  ],
  "origin": [
    46,
    57,
    66,
    71,
    72,
    73,
    74,
    81,
    82,
    87,
    89
  ],
  "remote": [
    46,
    57,
    66,
    71,
    72,
    73,
    74
  ],
  "mean0": 5.274725274725275,
  "mean2": 7.384615384615385,
  "pairs2": 336,
  "max": 22,
  "maxIds": [
    57
  ],
  "maxHex": 5,
  "originMax": 5,
  "improved": 20,
  "ms": 88,
  "center": [
    6,
    9,
    12,
    17,
    19,
    26,
    27,
    35,
    36,
    43,
    44,
    45,
    47,
    56,
    57,
    66,
    72,
    73,
    74,
    82,
    88
  ],
  "originTimes": [
    [
      46,
      1
    ],
    [
      57,
      0.8
    ],
    [
      66,
      0.6
    ],
    [
      71,
      1
    ],
    [
      72,
      0.8
    ],
    [
      73,
      0.6
    ],
    [
      74,
      0.4
    ],
    [
      81,
      1
    ],
    [
      82,
      0.2
    ],
    [
      87,
      1
    ],
    [
      89,
      1
    ]
  ]
}
Unordered reachable pairs increase 240 to 336; 20 road-connected nodes gain remote destinations, other 71 unchanged. 88 is origin, 7 remote destinations beyond four neighbors. Tile 57 has 22 total options. Road construction network remains unchanged. All 19 roads verified adjacent. No population was moved, so population conservation is not tested here. No claim of actual settlement or validated travel times.
## Reproduce (Python 3, standard library)
```python
p=[(q,r) for q in range(-5,6) for r in range(-5,6) if abs(q+r)<=5]
roads={tuple(sorted((a-1,b-1))) for a,b in [[46,57],[57,66],[66,74],[74,82],[82,88],[6,12],[12,19],[19,27],[27,36],[36,46],[9,17],[17,26],[26,36],[43,44],[44,45],[45,46],[71,72],[72,73],[73,74]]}
def h(i,j):
    x,y=p[i]; u,v=p[j]
    return max(abs(x-u),abs(y-v),abs(x+y-u-v))
n=len(p)
d=[[0 if i==j else (1 if tuple(sorted((i,j))) in roads else 5) if h(i,j)==1 else 999 for j in range(n)] for i in range(n)]
assert all(h(i,j)==1 for i,j in roads)
for k in range(n):
    for i in range(n):
        for j in range(n):
            d[i][j]=min(d[i][j],d[i][k]+d[k][j])
reachable=[[j+1 for j in range(n) if i!=j and d[i][j]<=5] for i in range(n)]
assert sum(map(len,reachable))==672
assert reachable[87]==[46,57,66,71,72,73,74,81,82,87,89]
print(reachable[87],sum(map(len,reachable))/n)
```
## Next
04b: 7-tile test with donor excess, intermediate no spare, remote destination spare. Compare R0/R1/R2 with M3, ensure nonnegative and conserved population, no forced intermediate settlement. 04c: 91-tile single origin with M2/M3; 04d sensitivity to speed and budget; 04e evaluation. Deferred questions: entrance/exit policy, movement cost, road capacity, physical travel time, allocation of competing destinations. No trade, gold rush or ecology feedback.
