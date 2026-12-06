# sheet-more: region badge sheet on phones

- Opening a badge list on a narrow plate now pulls the plate up under the header buttons (gap 125px -> 8px); closing restores centering. js/map/region.js openPopup/closePopup.
- Sheet gains the height: 6 -> 10 rows visible for Sweetwater (15 names); when rows overflow, a bottom fade plus a "+N more, scroll" line (updates on scroll, hidden at the end).
- Rows stay >= 40px, sheet above Mute, Close/Esc/same-badge close and name-tap travel unchanged.
- t57 (tests/e2e/t57_region_map.py) new checks: header-to-plate gap <= 24, 8+ rows or visible cue, layout restore; picks the largest badge. failbefore.txt: 2 new FAILs on original code; after: 67/67 PASS. npm test exits 0.
- Screenshot: after.png (captured one frame into the sheet's fade-in, hence slightly translucent).
- Note: one extra debug run of t57 was used to find a bug (clearing inline align-items removed centering); final code verified by the passing run.
