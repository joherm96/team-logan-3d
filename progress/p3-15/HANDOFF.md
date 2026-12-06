# P3-15a handoff
Built: Escalante (js/world/landmarks/escalante.js), Maze hill extras (maze-hill.js), cemetery (cemetery.js), parts.js, index.js (initPlaces, one import in main.js).
Cards: 3 draft entries appended to data/landmarks.json (ids escalante, maze-hill, cemetery; card positions near each place).
Tests: tests/unit/places-wave1.test.mjs, tests/e2e/t52_places.py. Hook: __logan.ext('places.state')({visible}).
Note: t52 patches served files (biome-data radialLimit, controller area) so teleports stick; P3-10b makes that unneeded.
Meshes seat on heightAt; the rendered terrain mesh differs slightly until P3-10b lands, so re-check seating then.
Tris: Escalante 342/600, Maze 80/260, Cemetery 286/350. Screens: /tmp/p315/t52-*.png
