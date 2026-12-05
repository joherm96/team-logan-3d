# P3-05c handoff

Branch p3-05c-scripts, commit 9cffced plus this note. No push, no merge.

Done
- content/dialogue/src/{dolores,teddy,mib,maeve}.dlg, all DRAFT, zero lint errors.
- Build links (checker accepted): Dolores hegel build-3; Teddy hegel build-3 and milton build-5; MIB hegel build-3; Maeve fanon build-3.
- Overhead src quotes verified on Wikiquote Season 1; see SOURCES.md.
- data/cast.json now lists dolores, teddy, mib, maeve (compiler requires it).
- Review page: content/review/dialogue-script.html (regenerated).

Open
- npm test exits 1: tests/unit/seams-data.test.mjs:27 asserts cast.json is {figures: []}. Not an owned file. Fix: expect the four figures (or the owner decides cast belongs elsewhere).
- Casting figures may place them in town (out of scope); check before merge.
- No second transcript cross-check (subslikescript returned "Loading...").
