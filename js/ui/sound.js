// STUB (WP1) for WP10 to replace. Pinned signature (master 3.2): app.sound = initSound(app)
// Real audio only in the top page, after the first eligible gesture (conv. 14). The stub never plays.
export function initSound(app) {
  void app;
  return {
    status: () => ({ playing: false, muted: false, loaded: false, position: 0 }),
    onMode(next, prev) { void next; void prev; },
  };
}
