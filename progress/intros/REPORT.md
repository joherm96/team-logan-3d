# Member intros

- content/members.json: Jonah's intro set verbatim; intro_old kept.
- tools/build_site.py: a member with no intro renders nothing on the page (no TODO box). The entry still goes to ctx.todos and the TODO report. The builder now also writes archive/members-intros.json ({stem: intro}, only members that have one). Adding a member's intro needs only an "intro" string in content/members.json plus a rebuild (python3 tools/build_site.py).
- js/interact/reader.js: host reader fetches archive/members-intros.json and shows the intro in a paragraph under the title bar, above the page frame. introFor() maps host-<stem> to the stem (layout place records carry no members field). No intro: paragraph stays hidden.
- archive/archive.css: html.embed .path-intro hidden, so the card does not show the intro twice.
- archive/members/*.html regenerated with the builder.
- tests/unit/member-intros.test.mjs: failbefore.txt (original code, exit 1), passes now.
- npm test exit 0 (npmtest.txt); audit_release 7/7 (audit.txt).
- Screenshots: host-card-jonah.png, archive-jonah.png.
