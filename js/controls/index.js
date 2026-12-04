// STUB (WP1) for WP6/WP7 to replace. Pinned signature (master 3.2):
//   app.controls = initControls(app) -> {setPose({x,z,yaw,pitch}), pose() (read-only getter), walkTo(idOrPose) -> {cancel()},
//                                        cancelWalk(), pause(), resume(), update(dt)}
// The stub only remembers the pose so the map, hooks and tests have something to read.
export function initControls(app) {
  let pose = { ...app.layout.spawn() };
  let paused = false;
  return {
    setPose(p) {
      pose = { x: p.x, z: p.z, yaw: p.yaw ?? pose.yaw, pitch: p.pitch ?? 0 };
    },
    pose: () => ({ ...pose }),
    walkTo(idOrPose) {
      const target = typeof idOrPose === "string" ? app.layout.approach(idOrPose) : idOrPose;
      void target; // WP7: straight walk + slide
      return { cancel() {} };
    },
    cancelWalk() {},
    pause() { paused = true; },
    resume() { paused = false; },
    update(dt) { void dt; void paused; },
    onMode(next, prev) { void next; void prev; },
  };
}
