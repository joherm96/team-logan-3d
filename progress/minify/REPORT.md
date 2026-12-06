# P3-20 minify release JS

- Minifier: `release.minify_js` in tools/release.py (stdlib Python). Strips comments and redundant whitespace only; strings, template literals (nested `${}`), regex literals and line breaks (ASI) are kept; no renaming; no source maps. Unterminated literals raise, which fails the build.
- Wired in `tools/preview.py cmd_build`: runs on the throwaway `git archive` copy after checks and before stamping, so the stamp digest matches the shipped files (the repo source is never touched). `stamp --check` on the built dir: ok.
- Own JS (90 files): 720,307 B -> 473,727 B raw.
- Own-JS gzip (per-file, level 9): before 274,068 B -> after 186,005 B.
- `OWN_JS_GZIP_MAX`: 280,000 -> 205,000 (measured + ~10%). `tests/audit_release.py` minifies in memory before gzip (idempotent), so a checkout (185,952 B) and a built dir (186,005 B) measure the same; both pass.
- Tests: `tests/unit/minify.test.mjs` (regex literal, template with `${}`, `//` and `/* */` inside strings, ASI, unterminated input); all 89 minified files pass `node --check`.
- E2E against the minified build (built dir plus tests/, served by the tests themselves; `tests/run.py --root <built dir>` cannot find tests/e2e there, so the scripts were run from a copy of the built dir): T45 PASS (zero console errors; first two runs hit 30 s/180 s load timeouts while the Mac was at load 12-14, third run clean), T48 PASS on high, medium and low tiers with zero console errors, T61 has one FAIL (`17 town + 6 halts + 10 landmarks + 27 people`, 66 rows) that fails identically on the unminified source, so it is a stale count in the test (cast is 32 now), not a minify effect; its console-error checks pass.
- Logs: _runs/minify-q.log, minify-t45c.log, minify-src61.log.
