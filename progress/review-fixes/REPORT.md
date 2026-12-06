# review-fixes report
1. people.js: personApproach now also rejects spots within 0.4 m of any open-world solid (allSolids(), which includes mesaRects()), and searches more distances (0.35x to 2x PERSON_STAND). region.js `clear`: the |pos|>110 early-out now only skips the town-wall check, not personApproach's solids test.
2. locations.js travelTo: for people, re-reads crowd.namedFigures() by ref and recomputes personApproach at click time. No unit test (needs the DOM overlay); code path is direct.
3. trails.js: grid min side padded by TRAIL_MAX_EDGE (was TRAIL_EDGE).
4. crowd.js: writeBrooms reuses one array, returns early with no sweepers; test accessor `_broomArray()` (brooms() still returns a copy).
Tests: tests/unit/review-fixes.test.mjs (3 tests). failbefore.txt: all 3 fail on main js (test 4 fails there only because `_broomArray` does not exist, so it is a weak before/after check). `npm test`: 675 pass, 0 fail (log ~/Projects/logan-3d-wt/_runs/rf-unit.log).
