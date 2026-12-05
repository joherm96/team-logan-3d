# P3-05 handoff (engine and compiler done, commit b8c7e75)

## Decisions
- .dlg grammar is documented at the top of tools/build_dialogue.py. Python compiles to data/dialogue/*.json; JS (js/dialogue/runtime.js, store.js) runs it.
- Visit count n increments when a talk opens; the return_visit node is used when n > 0 at open.
- Build-link rule: thinker mentioned >= 3 times in one "## Build N" section of content/builds/*.md or content/team/*.md.
- data/cast.json has an empty figures list, so ids starting with "_" (samples) skip the cast check. Real characters must be added to cast.json.
- Real examples: Milton -> Build 1 rejected (0 mentions), Milton -> Build 5 passes (7, jonah.md), Hegel -> Build 3 passes.
- pytest is not installed; tests/test_build_links.py also runs directly with python3.

## Changed files
js/dialogue/{runtime,store}.js, tools/{build_dialogue,check_build_links}.py, content/dialogue/**, data/dialogue/*, data/thinkers.json, content/review/dialogue-script.html, tests/unit/dialogue.test.mjs, tests/test_build_links.py, tests/fixtures/dlg_bad_*.dlg.

## Failing test
npm test: 464 pass, 1 fail: biome.test.mjs "quick build" timing (156 ms), load-dependent; passes alone. Not from this work.

## Next step
Real character scripts (later job), dialogue panel, TALK mode, hook registerTalkHooks into app wiring.
