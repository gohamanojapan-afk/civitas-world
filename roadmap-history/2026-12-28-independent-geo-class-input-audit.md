# Independent GEO-CLASS input audit

29,136 tiles in each of earth-v1, hydro-links-v1 and surface-fractions-v1; unique IDs, no nonfinite elevation, 4262 river tiles, 3103 positive ocean fraction tiles.

{
  "edges": 83011,
  "external": 8791,
  "asym": 0,
  "missingH": 0,
  "missingS": 0,
  "coastMissing": 1122,
  "riverEdges": 5740,
  "flat": 88,
  "negative": 0,
  "zero": 87,
  "lake": 1238,
  "hydroFields": [
    "id",
    "riverIds",
    "lakeIds"
  ]
}

Shared river ID adjacency is only a candidate connection, not proof of directed river flow. Missing neighbor IDs are outside land dataset, not automatically ocean. Coast fraction is not a river mouth. Next audit existing water connectivity generator and directed river geometry. User design: prioritize known river direction over representative elevation; coastal and multiple basin tiles may be boundary tiles; allocate runoff by adjacent basin counts, including ocean, preserving water; adjacent boundary tiles unresolved pending observation. No core or formal roadmap changes. No watershed classification executed. Local restricted basin data not accessed or published.
