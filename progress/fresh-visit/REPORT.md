# fresh-visit

Every load is a fresh visit. Visited, found, loop, session counting and conversation memory now live in memory only.

## Change
- js/store.js: `MEMORY_ONLY_KEYS` (logan3d.visited/found/loop/session/talk/talk.session) are routed to an in-memory map (`memoryRouted`); `clearLegacyMemory` removes old values from localStorage and sessionStorage at store creation. Settings (quality, controls, music, mode, music.pos/playing/ts) still persist.
- js/dialogue/store.js: conversation store uses private memory storage, never writes to the passed storages, and clears the old keys. Return lines still work within one page load.
- js/dialogue/index.js, js/main.js, js/interact/visited.js: unchanged (they go through the two stores above).

## Tests
- Unit tests that asserted persistence (dialogue, interact-visited, landmarks, reader, store-bus) now assert the new rule; new tests cover startup cleanup.
- tests/e2e/t69_fresh_visit.py, registered as T69 in tests/run.py. failbefore.txt: reload checks fail on the old code (run on a clean `git archive HEAD` copy). pass.txt: all PASS.

## Results
- `python3 -I tests/audit_release.py`: ok (7/7), own JS gzip 206,309 B.
- `npm test --silent`: every test passes except tests/unit/chunks.test.mjs, which cannot load: `Cannot find package 'three'`. No node_modules exists in /Users/jonahherman/Projects/logan-3d (the symlink target is empty), so this is an environment gap, not a timing flake and not caused by this change (it imports three directly).
