// js/train/index.js (P3-12): wires the Sweetwater train into the running game.
// Prompt: on the platform "E · Call the train" (no train, or an ambient pass), "E · Board" while it waits. Both are provider kind "board"
// for the shared picker (pick.js); the id differs per wording so the HUD repaints when it changes. Board only fires train:board for now.
// The world runs the controller in WALK and RIDE; MAP and READER freeze it. Cues go out on the bus (ambient:cue); with the sound off and
// the player within 150 m a caption toast stands in for them.
import { createTrainController, arcAtZ } from "./controller.js";
import { createTrainMesh } from "./train.js";
import { TIERS } from "../style/lighting.js";

const CAPTIONS = { whistle: "A train whistle", brake: "Brakes squeal", bell: "A bell rings", clatter: "Wheels on the rails" };
const MIND = "Mind the train";

export async function initTrain(app, env = {}) {
  const win = env.win || window;
  let data = env.data;
  if (!data) {
    try { const r = await fetch("data/train.json", { cache: "no-cache" }); data = r.ok ? await r.json() : null; } catch { data = null; }
  }
  const stop = data && data.stops && data.stops[0];
  const track = app.world && app.world.biome && app.world.biome.track;
  if (!stop || !track) return null;
  const testMode = /[?&]test=1/.test((win.location && win.location.search) || "");
  const emit = (n, p) => { if (app.bus) app.bus.emit(n, p); };
  const px = stop.platform.x, pz = stop.platform.z;
  const plat = { x: (px[0] + px[1]) / 2, z: stop.z };
  const stopS = arcAtZ(track, stop.z);
  const far = data.far || {}, call = data.call || {}, cues = data.cues || {};
  const fogFar = () => {
    const f = app.three && app.three.scene && app.three.scene.fog;
    return f && Number.isFinite(f.far) ? f.far : (TIERS[(app.world && app.world.tier) || "high"] || TIERS.high).far;
  };
  const collide = app.controls && app.controls.collision;
  const toast = (t) => { if (app.hud && app.hud.toast) app.hud.toast(t, 2200); };
  const soundOn = () => !!(app.sound && app.sound.isPlaying && app.sound.isPlaying());
  const range = Number.isFinite(cues.captionRange) ? cues.captionRange : 150;
  const pose = () => (app.controls && app.controls.pose ? app.controls.pose() : null);

  const busEmit = (name, payload) => {
    emit(name, payload);
    if (name !== "ambient:cue" || soundOn()) return;
    const p = pose();
    if (!p || Math.hypot(p.x - payload.x, p.z - payload.z) > range) return;
    const text = payload.reason === "mind" ? MIND : CAPTIONS[payload.cue];
    if (text) toast(text);
  };
  const ctl = createTrainController({
    track, stopS, platform: plat, fogFar, emit: busEmit, collide,
    cfg: { dwell: call.dwell, leave: call.leave, passEvery: far.passEvery, passFar: far.passFar, passNear: far.passNear, passSpeed: far.speed },
  });
  const mesh = createTrainMesh();

  const onPlatform = (p, pad) => p.x >= px[0] - pad && p.x <= px[1] + pad && p.z >= pz[0] - pad && p.z <= pz[1] + pad;
  const pad = Number.isFinite(call.promptRadius) ? call.promptRadius : 1.5;
  const provider = {
    kind: "board",
    pick(p, curId) {
      const k = ctl.promptKind();
      if (!k) return null;
      const id = k === "board" ? "train-board" : "train-call";
      if (!onPlatform(p, curId === id ? pad : 0)) return null;
      const dist = Math.hypot(p.x - plat.x, p.z - plat.z);
      return { kind: "board", id, ref: { id, x: plat.x, z: plat.z, verb: k }, dist, angle: 0, score: dist / 40 };
    },
    model(ref) {
      const action = ref.verb === "board" ? "E · Board" : "E · Call the train";
      return { id: ref.id, kind: "board", coming: false, key: "E", action, label: "train", sub: null, text: action };
    },
    activate(ref) { return ref.verb === "board" ? ctl.board() : ctl.call(pose()); },
  };
  if (app.interact && app.interact.addProvider) app.interact.addProvider(provider);

  const offerRow = () => {
    const add = app.hooks && app.hooks.get && app.hooks.get("help.addRow");
    return add ? add({ id: "train", keys: ["E"], action: "At the station: call the train", note: "Stand on the platform at Sweetwater" }, "map") : false;
  };

  let rowAdded = false, ghost = null;
  const frame = (dt, ctx) => {
    if (!rowAdded) rowAdded = !!offerRow();
    ctl.update(dt, { pose: ctx && ctx.pose ? ctx.pose : pose(), mode: ctx && ctx.mode, rail: ghost });
    mesh.update(ctl.cars, ctl.fade, ctl.visible);
  };
  const mod = { update: frame, setTier: (t) => mesh.setTier(t), setRig: () => {}, meshes: [mesh.group], runIn: ["WALK", "RIDE"] };
  if (app.world && app.world.register) app.world.register(mod);

  const api = { ctl, mesh, provider, stopS, call: () => ctl.call(pose()), state: () => ({ ...ctl.state(), mesh: mesh.stats(), prompt: ctl.promptKind() }) };
  if (app.hooks) {
    app.hooks.register("train.state", api.state);
    if (testMode) app.hooks.register("train.ghost", (p) => { ghost = p ? { x: p.x, z: p.z } : null; return ghost; }); // test only: a stand-in player for the yield rule
    if (testMode) app.hooks.register("train.at", (off) => { const o = {}; ctl.at(stopS + off, o); return { x: o.x, z: o.z, h: o.h }; }); // a point on the line, off metres from the platform centre
  }
  return api;
}
