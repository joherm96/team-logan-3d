# reader-blank report

## Verdict: real, but only in a time window (not test-mode-only, not a permanent blank)
Reproduced at 1280x800 with Playwright (swiftshader), Build 1 reader, in both `?test=1` and real mode
(real mode reached via the Locations panel since `teleport` is test-only). With the page loaded, the reader body is fine in both:
iframe src `archive/builds/build-1.html?embed=1`, body text length 23584, opacity 1, visible, iframe height 754 px.
So reader.js has no fade or timer that depends on real time.

## Root cause
The reader body is an iframe holding a separate document. It opens immediately, but the archive page arrives later.
Until then the body is the iframe's empty cream background with nothing in it: only the header bar shows. In the sweep, the
screenshot was taken while the iframe request was still in flight (machine busy with swiftshader), so it caught that empty window.
Mobile looked fine only because the page happened to load faster there. The reader had no loading state.

## Fix (js/interact/reader.js)
The iframe is wrapped in `.reader-body` with a `.reader-loading` status note ("Opening the page...") over it.
The note is hidden in `onFrameLoad`. The body is never bare cream.

## Tests
- tests/e2e/t64_reader_desktop.py: holds the Build 1 iframe request back 1.5 s, presses E at 1280x800 (test mode), asserts visible text
  (opacity > 0.5, height > 200) in the reader body both before and after the page arrives.
- Original reader.js: FAIL (progress/reader-blank/failbefore.txt: len 0 before the page arrives).
- Fixed reader.js: PASS (progress/reader-blank/after.txt).
- `npm test --silent`: exit 0.
- Screenshots: before-early.png (blank body, original), after-early.png (loading note), after-loaded.png (page content),
  original-loaded-test.png (original code after load: content present, proving the late-load cause).
