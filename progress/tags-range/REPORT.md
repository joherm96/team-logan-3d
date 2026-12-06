# tags-range
js/ui/nametags.js:
- Occluders: town colliders + allSolids() (solids.js, same register collision uses; env.solids / app.solids.all() override), rects built once. Mesa walls now hide tags.
- Range: every non-host figure (scene/folk/cast) is cut at CAST_RANGE (40 m); hosts show in the town box, outside it only within HOST_RANGE (70 m).
- Open panels: while <body> or <html> has card-open, talk-open, panel-open, locations-open, help-open or map-open (OPEN_CLASSES), or app.ui.blocking is truthy, all tags hide. No panel sets these yet except what other agents add; the UI must set one of those classes.
tests/unit/nametags.test.mjs: 3 new tests, 1 existing fog test adjusted (hosts 500 m outside town are now hidden by HOST_RANGE). failbefore.txt = new tests on old code (4 fail).
Note: Peter at 85 m was already cut by CAST_RANGE for e.cast entries; the test pins it.
