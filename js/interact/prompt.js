// js/interact/prompt.js (WP8): which place the bottom prompt names, and its words (all from data/town.json + strings.js).
import { pickPlace, displaySub } from "./places.js";
import { STR } from "./strings.js";

/** Words for a place: {id, key, action, label, sub, coming, text}. `text` is the one line a screen reader hears. */
export function promptModel(place) {
  const coming = place.status === "coming" || !place.href;
  const read = place.kind === "building";
  const action = coming ? STR.coming : read ? STR.keyRead(place.label) : STR.keyOpen;
  return {
    id: place.id,
    kind: place.kind,
    coming,
    key: coming ? null : "E",
    action,
    label: place.label,
    sub: displaySub(place),
    text: coming ? `${place.label} · ${STR.coming}` : action,
  };
}

/** createPrompter({places, pose(), enabled(), show(model|null)}) -> {update(), current(), model(), reset()}. */
export function createPrompter({ places, pose, enabled, show }) {
  let cur = null; // place
  let model = null;
  const set = (place) => {
    if ((place && place.id) === (cur && cur.id)) return;
    cur = place;
    model = place ? promptModel(place) : null;
    if (typeof show === "function") show(model);
  };
  return {
    update() {
      const p = pose();
      if (!p || (typeof enabled === "function" && !enabled())) return set(null);
      const hit = pickPlace(places, p, cur);
      set(hit ? hit.place : null);
    },
    current: () => cur,
    model: () => model,
    reset: () => set(null),
  };
}
