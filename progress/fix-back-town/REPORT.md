# fix-back-town

Bug: in the class gallery (sandboxed iframe, no ?embed=1) "Back to the town" on archive pages did nothing, because archive/archive.js treated any framed page as the town reader (postMessage logan:close to a parent that ignores it, plus embed=1 added to every link).

Fix (archive/archive.js): new READER flag = explicit ?embed=1. EMBED (framed or READER) still only hides chrome and disables audio. Message passing, link rewriting, location.replace and Escape forwarding now require READER. Framed-only pages keep plain links; back-town navigates to ../index.html. No generated copy of archive.js exists (build_site.py never writes it).

Tests: new tests/pipeline/test_framed_back_town.py (3 tests: sandboxed frame without embed=1 navigates to /index.html, posts nothing, links carry no embed=; internal link in that frame stays plain; ?embed=1 frame posts logan:close and does not navigate). Existing framed tests in test_embed.py now load their frames with ?embed=1, as the reader does.

Evidence (raw logs in _runs/fix-back-town-1/):
- old archive.js: new.log/old.log -> 2 of 3 new tests FAIL (links got embed=1; back-town swallowed, no navigation); new code: 3/3 OK.
- t31_reader_maze.py: PASS (17/17).
- tests/pipeline full run: failures identical to the unmodified main checkout (pipe-base.log; pre-existing content/Aaron-related), see pipe2.log.
- npm test --silent: exit 0 (one earlier run hit the load-sensitive chunks perf assertion, passed on rerun).
- tests/audit_release.py: ok (7/7).
