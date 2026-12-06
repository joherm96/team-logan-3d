locations.js: retry now guarded by typeof win.setInterval === "function" and capped at 100 tries (~10 s, was 200).
tests/unit/loc-interval.test.mjs: no-throw with a win lacking setInterval, and clearInterval after the cap; fails on old code (failbefore.txt).
npm test --silent exits 0 and no longer prints the TypeError.
