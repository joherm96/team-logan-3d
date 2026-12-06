# T11 intermittent "did not reach __logan.ready": report

Verdict: pre-existing, not caused by open-classes.js or the locations.js retry guard. The test's 20 s ready wait sits on the
actual boot time of the third 3D page (reduced-motion case), which is about 20.0-20.5 s under SwiftShader. Fixed in the test only.

## Evidence
- 27 checks vs 26: a failed `ready()` adds one extra failing check (26 passing + 1 fail = 27). Not a new check.
- No module-load error: the failing page's console/pageerror/failed-request list was empty, and at the moment of failure
  `window.__logan.ready === true` and `<html class="js-on ready">`. The page had booted, just after the 20 s wait expired.
- The same failure reproduces on bc50736 (before the diff), every run.

## Run counts (tests/run.py quick --only T11, one at a time, via heavy; other agents were loading the machine)
| commit | run 1 | run 2 | run 3 |
|---|---|---|---|
| main 5618255 (20 s wait) | FAIL: reduced motion | FAIL: reduced motion | FAIL: reduced motion |
| bc50736 (20 s wait) | FAIL: reduced motion | FAIL: reduced motion | FAIL: reduced motion |
| main + test fix (90 s wait) | PASS 26/26 | PASS 26/26 | PASS 26/26 |

Measured ready times with the fix: force3d+low memory 3.0 s, force3d+iPhone 13 12.9 s, reduced motion 20.3-20.5 s.
The case that fails varies with load (iPhone 13 at ~13 s can also cross 20 s when busier), which matches "a different case each run".

## Change
tests/e2e/t11_fallbacks.py only: ready wait 20 s -> 90 s, prints "ready after N s" notes, and the failure message now includes
console problems and `__logan` state. No product code changed, so `npm test` was not rerun.
Side note: js/dialogue/panel.js has a harmless double semicolon (`syncOpenClasses(doc);;`) from the refactor.
Raw logs: /Users/jonahherman/Projects/logan-3d-wt/_runs/t11-boot-x/
