# review-fix report
1. region.js: clampPins now delegates to exported clampPinList, which resets every pin's marginLeft before any early return (wide, hidden, clustered). The existing resize listener already calls clampPins when open; no second listener added.
2. nametags.js: blocked-by-panel branch sets acc = OCCLUSION_EVERY before returning.
4. nametags.js: removed dead "panel-open" from OPEN_CLASSES (grep showed nothing sets it).
6. hud.js: removed the click-handler and toast-regex Back hides; setFar owns visibility.
7. locations.js: bus "mode:enter" with mode != WALK calls close() (same bus.on pattern as help.js/nametags.js).
Tests: tests/unit/review-fix.test.mjs, 4 tests (items 1, 2, 4). npm test: 687 pass, 0 fail.
failbefore.txt: the run against original code failed at import (clampPinList did not exist), so it shows a failure but not the individual assertion failures; the item 2 test was also fixed after that run (fake classList). Item 7 has no test.
