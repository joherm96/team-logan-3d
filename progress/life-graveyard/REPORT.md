# Old graveyard detail pass — incomplete visual acceptance

Code changes committed; visual acceptance remains unfinished at the job hard step limit.

## Defects identified in code and addressed

- The field ended after a small fenced yard and sparse exterior markers. Added seven staggered burial plots (42 solid crosses), earth beds, and exposed stones around the existing yard.
- Southern boundary rails were entirely absent outside the gate posts. Added two fence spans with grounded foot posts; retained the 2.8 m gate opening.
- Kept the central approach and E interaction clear. No new collision barriers, draw calls, runtime systems, card text, dialogue, labels, or character placements.

## Scene basis and details

S1E5, Contrapasso: anonymous white crosses spread across dry burial ground. Seven compact data-driven plot groups continue that established field. Slightly leaning crosses, varied faded wood colours, exposed wood at their feet, elongated earthen beds, and small exposed stones are environmental interpretations of the dry weathered cemetery, not claims of individually matched screen props. The southern fence continues the existing location design.

Unsure and skipped: gravedigger tools, fresh burial activity, flowers, lanterns, wagon tracks, tumbleweed, animals, visitors, and any additional coffin contents. Their presence in this specific scene could not be confidently recalled. Existing coffin and card text were left as authored.

## Measured cost

Cemetery mesh: 781 -> 3,109 triangles, delta +2,328. Existing single vertex-colour material merge remains unchanged: +0 draw calls. Updated CEMETERY.budget only, by the measured delta; no test snapshots or assertions were changed.

## Verification

- Focused places-wave1 and scene-props tests: 16/16 pass, including terrain seating, geometry validity, budgets, and no new glow mesh.
- Full suite with Loom Python on PATH: npm test --silent exits 0, 789/789 pass.
- python3 -I tests/audit_release.py: exits 0, 7/7 pass.
- git diff --check: passed before report creation.
- Initial suite had three environment failures because the default macOS Python rejected -P. Corrected PATH and reran the full suite successfully.

## Unfinished screenshots and browser acceptance

No before/after contact sheets are delivered, and no visual defect audit is claimed. Captures were queued behind machine-wide heavy runs. Initial attempts failed due to the default Python rejecting -P, missing Pillow in Loom Python, and a Locations selector using place:cemetery instead of landmark:cemetery. The capture script was corrected to Loom Python, ffmpeg, and landmark:cemetery, but corrected runs remained queued behind another full e2e run at the hard step limit. All owned capture processes were stopped.

Thus actual Locations arrival, seven matching inspection poses, prompt/card browser checks, all-shot visual inspection, and final-revision after shots remain unverified. The commit requires a follow-up visual pass before acceptance.

Raw scripts, original-JavaScript baseline snapshot, and all attempt/test logs: /Users/jonahherman/Projects/logan-3d-wt/_runs/life-graveyard-1206/ . Final passing test logs: tests-retry.log and audit-retry.log; focused.log contains the 16 focused tests.
