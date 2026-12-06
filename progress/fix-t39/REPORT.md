# fix-t39: T39 boot guard fails on main

## Cause 1 (fixed): stale case, "_b kept" and "retry marker not cleared"
The boot guard in index.html cleaned up (drop ?_b from the address bar, delete the sessionStorage retry marker) only on its
250 ms setInterval tick after main.js adds the `ready` class. Since bb3c178 the post-ready main-thread work has grown
(lazy modules nametags/help/landmarks/places/train/region/dialogue, and the new Locations menu, people, scenes and
Mesa modules, plus chunk builds), which starves that timer, so the test (and a user) can observe `ready` with `?_b=` still in
the bar. Not a test bug: the guard's promise is that the address bar is clean once the town is ready.
Fix: index.html now also cleans up from a MutationObserver on the html class attribute, so it runs as a microtask the moment
`ready` is added; the interval stays as a fallback.
Breaking commit: not a single commit. index.html and the guard are unchanged since bb3c178; the race got reachable through the
accumulated post-ready work from the merges 401c8ce (locations menu), 503b307 / f76828a (people, cast), bccefdf (scene props) and
1426215 (Mesa). A first-parent bisect is not meaningful because the failure is load-dependent (it passed once on HEAD under load).

## Cause 2 (not fixed): "slow" case, Page.goto Timeout 150000 ms
Standalone, the slow case passes (load event at 37-42 s). In the full T39 sequence (stale, missing, slow in one browser) it
intermittently hangs: in a debug run the page was unresponsive after 57 requests (last crowd-looks-named.js), goto gave up
after 333 s of wall clock. The same run without the stale case, or without the missing case, passed. After the fix above, the
full file went 13/13 once and hit the goto timeout once, so it is NOT yet stable twice in a row. Likely an interaction of
the shared software-GL browser with the earlier boots plus tonight's heavier boot (crowd-looks-named at boot); needs a
separate investigation (e.g. a fresh browser per case in the test, or find the main-thread stall in crowd boot).
