# people-abc: people in alphabetical order

- New pure helper `sortByName(list, nameOf)` exported from js/map/region.js (case-insensitive localeCompare, non-mutating).
- Used in: region/town-map `#map-people-list` (buildPeopleList), narrow-plate badge popup (openPopup, by label), Locations menu People group (buildLocations). Other groups and search ranking unchanged.
- Test: tests/unit/people-alpha.test.mjs. Fail-before on main: progress/people-abc/failbefore.txt (2 fail); after: 2 pass.
- `npm test --silent`: 776 pass, 0 fail. `python3 -I tests/audit_release.py`: ok (7/7). t57_region_map.py: 67/67 (it did not assert order, unchanged).
- Shot: progress/people-abc/people-list-390x844.png (region map badge popup at 390x844, Angela, Armistice, Clementine, Dolores ...). The town-map #map-people-list is display:none in the panel at this viewport (pre-existing), so the sorted DOM order was checked by script instead (Akecheta ... Wyatt).
