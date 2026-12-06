# Mesa look fixes

1. Interior brightness: ceiling 0x8c939c -> 0x6a7078; floor tiles darkened about 15% (FLOOR table); office partitions use new INT_CONCRETE 0x6b6f76; the inside face of each outer wall gets a thin INT_CONCRETE skin. Lit strips and screens unchanged. Interior is clearly lit but the pale blue-white ceiling and wall faces are gone (before-interior.png vs after-interior.png).
2. Exterior: CONCRETE restored to the original 0xc9ccd0 (from a8ed5b8's parent). Outside walls match the old look (before-exterior-S.png vs after-exterior-S.png; outside is unchanged apart from the interior skin not being visible).
3. Bernard faces 180 = (sin f, cos f) = (0,-1) = toward -z. His tablet table is at world z -188.2 (he stands at -186.1), so he faces the table both before and after: the screenshot (before-bernard-S.png) shows him from behind looking at the table. No change needed to data/cast.json. Elsie (z -190.5, face 0 = +z) stands on the far side and faces the table and Bernard; correct, unchanged.

Tests: npm test --silent exit 0 (692 pass, 0 fail). No test edits.
Note: the "after" interior shot (after-bernard-S/after-interior) was taken before the floor darkening; after-exterior-S.png and after-mesa-E.png include it.
