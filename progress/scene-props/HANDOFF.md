# scene-props handoff

Status: work done and verified; only the commit is outstanding.

- Done: scene props for 10 landmarks and 5 halts (js/world/landmarks/scenes.js, index.js, halts.js HALT_CARDS), tagged card titles in data/landmarks.json, tests/unit/scene-props.test.mjs, screenshots and REPORT.md in progress/scene-props/.
- Checks: npm test 0 fail; t58 41 PASS, no fails; three screenshots viewed.
- Blocker: pre-commit rejects the commit. .owned-files lists `js/world/landmarks/` and `progress/` but the hook uses shell `case` globs, so those need `js/world/landmarks/*` and `progress/*`.
- Next: fix those two lines in .owned-files, `git add progress/scene-props/HANDOFF.md`, then `git commit` (everything else is already staged). Do not stage progress/location-scenes-1206.md.
- Not covered: halt props and halt sign second line were checked by unit test only, not in the browser. Las Mudas cafe table (S1E2) is cited only in the Las Mudas Halt card.
