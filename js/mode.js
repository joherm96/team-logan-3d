// js/mode.js: mode machine SKELETON (WP1). WP12a fills it (Enter, reader wiring, fades).
// Modes and allowed moves per master 3.2:
//   LANDING->FLY_IN->WALK; WALK<->FLY_UP<->MAP; WALK->READER; MAP->READER; READER->its returnMode.
export const MODES = Object.freeze(["LANDING", "FLY_IN", "WALK", "FLY_UP", "MAP", "READER"]);
export const ALLOWED = Object.freeze({
  LANDING: ["FLY_IN"],
  FLY_IN: ["WALK"],
  WALK: ["FLY_UP", "READER"],
  FLY_UP: ["WALK", "MAP"],
  MAP: ["FLY_UP", "READER"],
  READER: [], // only its returnMode (WALK or MAP), checked in request()
});
const HANDLES = ["world", "controls", "interact", "map", "sound", "entry", "hud"];

export function createMode(app) {
  let current = "LANDING";
  let returnMode = null;
  return {
    get current() { return current; },
    get returnMode() { return returnMode; },
    /** Returns false for illegal moves, true when the transition ran. args: {returnMode} when entering READER. */
    request(name, args = {}) {
      if (!MODES.includes(name)) return false;
      const legal = current === "READER" ? name === returnMode : ALLOWED[current].includes(name);
      if (!legal) return false;
      if (name === "READER") {
        if (!["WALK", "MAP"].includes(current)) return false;
        returnMode = current;
      }
      const prev = current;
      // (1) cancel pending work
      if (app.controls) app.controls.cancelWalk();
      // (2) mode:exit
      app.bus.emit("mode:exit", { mode: prev, next: name });
      // (3) set mode, call every onMode
      current = name;
      if (name !== "READER") returnMode = null;
      for (const h of HANDLES) {
        const handle = app[h];
        if (handle && typeof handle.onMode === "function") handle.onMode(name, prev, args);
      }
      // (4) mode:enter
      app.bus.emit("mode:enter", { mode: name, prev });
      // (5) focus rule: WP12a (LANDING none, WALK canvas, MAP heading, READER iframe)
      return true;
    },
  };
}
