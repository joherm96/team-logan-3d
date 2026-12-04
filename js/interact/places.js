// STUB (WP1) for WP8 to replace. Pinned signature (master 3.2):
//   app.interact = initInteract(app) -> {openPlace(id), closeReader(), prompt}
export function initInteract(app) {
  void app;
  return {
    openPlace(id) { void id; return false; }, // WP8: opens the reader iframe of the place's href (?embed=1)
    closeReader() {},
    prompt: null,
    onMode(next, prev) { void next; void prev; },
  };
}
