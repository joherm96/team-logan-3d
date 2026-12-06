# Fresh visit test updates

Every page load starts a new visit. These tests now exercise visit memory rather than legacy localStorage persistence. No checks were deleted and unrelated assertions were preserved.

| Test / check | Old -> new |
| --- | --- |
| T36: visited ids marked in the Places panel | Seed `logan3d.visited` in localStorage -> open the build-3 and host-ian readers during this visit. Assert that marked panel ids equal both `__logan.state().visited` and the original expected ids. |
| T50: `logan3d.found holds the landmark` | Read localStorage -> read `__logan.ext('landmarks.state')().found`; still require exactly dry-well. |
| T50: `found is still saved once` | Saved storage entry -> exactly one dry-well entry in visit state after reopening and walking away. |
| T50: `E on the bench opens its card and saves it` | Saved storage entries -> card id remains rail-bench and visit state contains exactly dry-well, rail-bench in order. |
| T50: `found survives a reload` | Both landmarks persist -> found is empty again after reload and readiness. |
| T57: `unfound place shows ?` | localStorage-seeded found setup -> discoveries made during this visit; maze-hill still displays `?` and found=0. |
| T57: `found place shows its name` | Cemetery seeded in localStorage -> teleport into the cemetery discovery area and step the page; cemetery still displays its name and found=1. |
| T57: `halts: Sweetwater and a stood halt found, others ?` | halt:pariah seeded in localStorage -> stand on Pariah's platform and step the page; Sweetwater and Pariah remain found while Mudas remains unknown. |
| T58: `pariah: found is saved` | localStorage -> landmark visit state's found list contains pariah. |
| T58: `las-mudas: found is saved` | localStorage -> landmark visit state's found list contains las-mudas. |
| T58: `fort-forlorn-hope: found is saved` | localStorage -> landmark visit state's found list contains fort-forlorn-hope. |
| T58: `end-of-the-line: found is saved` | localStorage -> landmark visit state's found list contains end-of-the-line. |
| T58: `ghost-nation: found is saved` | localStorage -> landmark visit state's found list contains ghost-nation. |

T57 uses the same discovery setup for ordinary motion, reduced motion, and the narrow phone badge-list case. Its pin, travel, motion, and badge assertions are unchanged.

## Validation

Linked the existing `/Users/jonahherman/Projects/logan-3d/node_modules` into this worktree (uncommitted), then ran:

```sh
export PATH=/Applications/Loom.app/Contents/Resources/runtime/python/bin:$PATH
HEAVY_BACKGROUND=1 heavy python3 -P tests/run.py quick --root . --only T36,T50,T57,T58 > ../_runs/fresh-tests.log 2>&1
```

Waited using bounded 5-second process polls and inspected the final output and exit status (0).

- T36: PASS, 32/32 checks.
- T50: PASS, exit 0, FAILS: none.
- T57: PASS, 67/67 checks.
- T58: PASS, exit 0, FAILS: none.
- Runner: `quick: OK PASS=4 FAIL=0 MISSING=0 SKIPPED=0 CUT=0`.

After the test run, removed only unused imports/constants and adjusted documentation whitespace/wording. `git diff --check` passed. No application JavaScript was edited and nothing was pushed.
