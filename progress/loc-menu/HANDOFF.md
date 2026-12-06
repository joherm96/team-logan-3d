# loc-menu handoff

Status: done, committed on branch loc-menu (a159fc9 plus this file). Nothing pending.

- Locations menu: js/ui/locations.js (pure builder + DOM panel), button in js/ui/hud.js, hint toast on first WALK entry.
- Key is F, not L: L already toggles mouse-lock look (js/controls/controller.js). Help row "locations" added (17 rows).
- 60 entries: 17 town (incl. hosts), 6 halts, 10 landmarks, 27 people. Landmarks named "<Id name> (<label>)" so "fort" finds Fort Forlorn Hope.
- Tests: npm test 630/630; t61_locations and t45_help pass. Screenshots in this folder (looked at).
- Old tests that read #hud-count / STR.progress were updated (hud, interact-places, interact_browser, t46, t50, ui_strings).
- Not run: t46, t50, interact_browser.py, full e2e suite. Mobile panel's last row sits under the Mute button.
