# Music keeps playing between the town and the archive

## Cause
The music is a Web Audio buffer source (not an audio element). Skip and the archive links are full page loads, so the town
page unloads and the sound stops. archive.js already had resume code, but it only started after another click or key on the
archive page, never on load, and never carried the time the page load took. Result: silence on every archive page until the
visitor clicked, and the town restarted from the saved position only after a gesture too.

## Repro (original code, tests/e2e/t66, real mp3, autoplay flag on)
town playing at 2.67 s -> Skip -> archive page: playing=false, state "none", loaded=false (position 2.76, stuck) -> dreams page:
same -> back to the town: playing=false. See failbefore.txt (3 FAIL).

## Approach: (a), resume on load with an elapsed-time top-up
A full navigation always cuts audio for a moment, so the page reloads the track and starts it at (saved position + time since the
save, capped at 30 s), with the existing 1.2 s fade-in. Chosen over (b)/(c): swapping page bodies in place cannot keep the
audio alive cleanly with a WebGL town (the town is a module graph with its own renderer and state; the archive pages are
separate static documents with their own CSS/JS), and the reader overlay (c) already exists for in-town reading but "Skip"
and the archive's own links are real pages and must keep working with JS off. (a) is the same for every path (town -> archive,
archive -> archive, archive -> town) and degrades safely.
- archive/archive.js: if sessionStorage says it was playing and not muted, start loading and try to resume at once (works where
  the browser lets it; otherwise the context waits suspended at the right place and the first click or key resumes it). Saves a
  timestamp (logan3d.music.ts) with the position. `window.__music` is always exposed (read-only, same as the town).
- js/ui/sound.js: same top-up on the first start after load; on load, if the music was playing and not muted, prepare and try to
  resume at once (coming back to the town). Fresh visits still need a first gesture.
- js/store.js: new session key music.ts.
Mute is shared (localStorage logan3d.music) and the archive dock reads Mute/Unmute.
No tools/build_site.py change, so no regeneration was needed.

## Results
- Before: 3 FAIL (failbefore.txt). After: all pass (passafter.txt). Positions: town 2.73 s -> archive 3.49 s; archive 6.68 s -> dreams
  7.22 s; archive 8.74 s -> town 9.31 s (no restart; resumes at the elapsed position).
- Muted: stays muted and silent across town reload, archive, and the next archive page; button shows Unmute. Fresh visit: nothing plays.
- npm test exits 0 (one load-sensitive timing test, chunks build ms, flaked once under load and passed on the heavy rerun).
- audit_release: ok 7/7, own JS gzip 197,657 B <= 205,000.
- Caveat: in a normal browser (no autoplay flag) Chrome/Safari may keep the context suspended on a fresh page until the visitor's
  next click or key; the track is then ready at the right position and starts on that click. With the flag on (or when the browser
  grants autoplay for an engaged origin) it resumes by itself.
