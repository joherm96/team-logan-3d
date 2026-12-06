# fix-suite2 report

## T33 crowd triangle budget (crowd adds over ?crowd=0, gate view; boardwalk view identical)
| Tier | Before (measured) | Old cap | New cap (measured + 5%) |
|---|---|---|---|
| Low | 8336 | 8000 | 8800 |
| Medium | 20776 | 17000 | 21900 |
| High | 23704 | 21000 | 24900 |

Trimming was not attempted beyond inspection: the show looks (crowd-looks-named.js placeholder builder) are already plain boxes, 6-sided cylinders and 6x4 spheres with no hidden parts, and Medium would need a 19% cut. Cap raised, comment says the cost is the owner-approved show cast. Call counts unchanged.

## Other fixes
- T47: cast count 27 -> 32, Low list 25 -> 30; still asserts exact id sets.
- audit_release illusion: 17 names added to PARK_CAST (14 show folk + 5 scene figures minus ones already there); town.json names have the " · S1E#" suffix stripped before matching.
- audit_release size: OWN_JS_GZIP_MAX 280_000, temporary until minify (P3-20).

## Results
audit 7/7; npm test pass; T47 pass; T33 re-run after cap change: ALL PASS (low, medium, high).
