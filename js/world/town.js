// STUB (WP1) for WP4a/4b to replace. Pinned signature (master 3.2):
//   app.world = await initWorld(app) -> {targets, setVisited(id), update(dt), pause(), resume(), setTier(t)}
// WP1 draws every place footprint as a gray box (night-dark scene) so everyone can see the layout,
// and publishes invisible footprint proxies (userData.placeId) in `targets` (conv. 22).
import * as THREE from "three";

export async function initWorld(app) {
  const { scene } = app.three;
  const group = new THREE.Group();
  group.name = "wp1-graybox";
  scene.add(group);
  scene.background = new THREE.Color(0x0b1020);
  scene.fog = new THREE.Fog(0x0b1020, 120, 320);
  scene.add(new THREE.HemisphereLight(0x8aa2ff, 0x2a2430, 1.6));
  const sun = new THREE.DirectionalLight(0xdde6ff, 1.4);
  sun.position.set(-40, 80, 60);
  scene.add(sun);

  const L = app.layout;
  const b = L.bounds;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(b.x[1] - b.x[0], b.z[1] - b.z[0]),
    new THREE.MeshLambertMaterial({ color: 0x3a3548 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((b.x[0] + b.x[1]) / 2, 0, (b.z[0] + b.z[1]) / 2);
  group.add(ground);
  const st = L.street;
  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(st.x[1] - st.x[0], st.z_from - st.z_to),
    new THREE.MeshLambertMaterial({ color: 0x56506a })
  );
  street.rotation.x = -Math.PI / 2;
  street.position.set((st.x[0] + st.x[1]) / 2, 0.02, (st.z_from + st.z_to) / 2);
  group.add(street);

  const gray = new THREE.MeshLambertMaterial({ color: 0xa8adb8 });
  const grayHost = new THREE.MeshLambertMaterial({ color: 0xb7bcc6 });
  const grayProp = new THREE.MeshLambertMaterial({ color: 0x5d626c });
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const targets = [];
  const boxes = new Map();

  for (const p of L.places()) {
    let mesh;
    if (p.kind === "host") {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, p.h, 12), grayHost);
    } else if (p.variant === "arch") {
      mesh = new THREE.Group(); // two posts and a lintel; the span between is open
      for (const c of L.colliders().filter((k) => k.id.startsWith(p.id + ":post"))) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(c.hw * 2, p.h, c.hd * 2), gray);
        post.position.set(c.cx - p.x, p.h / 2, c.cz - p.z);
        mesh.add(post);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(p.w, 1, p.d), gray);
      lintel.position.set(0, p.h - 0.5, 0);
      mesh.add(lintel);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), gray);
    }
    mesh.position.set(p.x, p.kind === "host" ? p.h / 2 : mesh.isGroup ? 0 : p.h / 2, p.z);
    mesh.rotation.y = p.rot;
    group.add(mesh);
    boxes.set(p.id, mesh);

    const proxy = p.kind === "host"
      ? new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, p.h, 8), proxyMat)
      : new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), proxyMat);
    proxy.position.set(p.x, p.h / 2, p.z);
    proxy.rotation.y = p.rot;
    proxy.userData.placeId = p.id;
    group.add(proxy);
    targets.push(proxy);
  }

  for (const c of L.colliders()) {
    if (c.id.startsWith("gate") || !/^(lamp|trough|well|watertower|windmill|cactus|fence):/.test(c.id)) continue;
    let m;
    if (c.kind === "capsule") {
      const len = Math.hypot(c.bx - c.ax, c.bz - c.az);
      m = new THREE.Mesh(new THREE.BoxGeometry(len, 1.2, c.r * 2), grayProp);
      m.position.set((c.ax + c.bx) / 2, 0.6, (c.az + c.bz) / 2);
      m.rotation.y = -Math.atan2(c.bz - c.az, c.bx - c.ax);
    } else {
      m = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r, 1.6, 8), grayProp);
      m.position.set(c.cx, 0.8, c.cz);
    }
    group.add(m);
  }

  return {
    targets,
    boxes,
    setVisited(id) { /* WP4: lit marker for visited places */ void id; },
    update(dt) { void dt; },
    pause() {},
    resume() {},
    setTier(t) { void t; },
    onMode(next, prev) { void next; void prev; },
  };
}
