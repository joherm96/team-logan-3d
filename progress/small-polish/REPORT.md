# small-polish report
- help.js open row note: "Talking to characters comes later" -> "Press E at a door or sign" (t45 e2e does not check the note text).
- Mesa colours (old -> new, ~25% luminance down):
  - CONCRETE walls 0xc9ccd0 -> 0x97999c
  - FLOOR office 0x4a3223 -> 0x382619; programming 0x626b77 -> 0x4a5059; repair 0x7d848d -> 0x5e6369; operations 0x555d68 -> 0x40464e; lobby 0x6c747e -> 0x505860; apron 0x5a5e64 -> 0x44474b (checker 0.92/1.12 kept)
  - Ceiling light strips COOL 0xdcefff -> STRIP 0xb4c4d4 (roof-edge, sign, glass unchanged)
- Unit test: brightest floor tile luminance < 0.45 (old repair tile ~0.58).
