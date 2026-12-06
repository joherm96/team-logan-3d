# badge-popup

Narrow plate (lay != null): the person-badge list is now a fixed bottom sheet under the plate (js/map/region.js openPopup), two columns of rows, heading and Close on one row, scrolls for the rest. Wide plate: unchanged in-plate list. Esc now closes an open list first (previously it left the region).

Checks added to tests/e2e/t57_region_map.py (badge_list, 390x844). Before (failbefore.txt): overlap 10 pins, 2 of 15 rows visible, Esc left the map, later click timed out. After: T57 PASS 61/61; npm test exit 0.
Screenshots: before.png, after.png. After: 8 of 15 rows visible, 0 pin overlap, buttons 40px.
Known nit: the fixed Mute button still floats over the sheet's bottom-right corner.
