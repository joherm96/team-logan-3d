# open-classes refactor

- Copies found: 5 (panel.js open and hide, card.js two, help.js one). All five were byte-identical, so no union logic was needed.
- New helper: js/ui/open-classes.js `syncOpenClasses(doc)`, same guard (body, classList, querySelector) and same three toggles. All five sites call it.
- Tests: tests/unit/open-classes.test.mjs, 3 tests; full suite 695 pass, 0 fail (8 open/closed combinations, stale-class clearing and missing-DOM guard, source check that all five sites use the helper).
- The test was not run against the old inline code first; the copies were identical to the helper by inspection and a mechanical replace.
