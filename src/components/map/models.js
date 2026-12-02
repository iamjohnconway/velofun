import * as THREE from 'three';

/*
 * Low-poly 3D icons for the map, built from three.js primitives (no model files).
 * Every model stands on y = 0, is about 1 unit tall and faces +z.
 */

const mats = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!mats.has(key)) {
    mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.02, flatShading: true, ...opts }));
  }
  return mats.get(key);
}

function mesh(geo, color, opts) {
  const m = new THREE.Mesh(geo, mat(color, opts));
  return m;
}

function at(obj, x, y, z, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  return obj;
}

function cup() {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24), '#FFFFFF'), 0, 0.03, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.62, 20, 1, true), '#C9814F', { side: THREE.DoubleSide }), 0, 0.38, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20), '#C9814F'), 0, 0.09, 0));
  g.add(at(mesh(new THREE.CircleGeometry(0.4, 20), '#5A3A24'), 0, 0.62, 0, -Math.PI / 2));
  g.add(at(mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16, Math.PI * 1.2), '#C9814F'), 0.44, 0.4, 0, 0, 0, -Math.PI * 0.6));
  g.add(at(mesh(new THREE.TorusGeometry(0.43, 0.035, 6, 24), '#F3C9A6'), 0, 0.69, 0, Math.PI / 2));
  for (let i = 0; i < 3; i++) {
    const s = mesh(new THREE.SphereGeometry(0.07 - i * 0.012, 8, 6), '#FFFFFF', { transparent: true, opacity: 0.75 });
    s.userData.steam = i;
    g.add(at(s, -0.08 + i * 0.08, 0.85 + i * 0.16, 0));
  }
  return g;
}

function burger() {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(0.5, 0.46, 0.18, 18), '#E2A15E'), 0, 0.12, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.14, 18), '#6B3E26'), 0, 0.28, 0));
  g.add(at(mesh(new THREE.BoxGeometry(0.86, 0.04, 0.86), '#F5C84C'), 0, 0.37, 0, 0, Math.PI / 4));
  g.add(at(mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 10), '#7FBF5A'), 0, 0.41, 0));
  const top = mesh(new THREE.SphereGeometry(0.52, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#E8A963');
  g.add(at(top, 0, 0.44, 0));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(at(mesh(new THREE.SphereGeometry(0.035, 6, 4), '#FFF3D6'), Math.cos(a) * 0.3, 0.86 - (i % 2) * 0.06, Math.sin(a) * 0.3));
  }
  return g;
}

function tree() {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.42, 8), '#8A5A3C'), 0, 0.21, 0));
  g.add(at(mesh(new THREE.IcosahedronGeometry(0.42, 0), '#5E9A5E'), 0, 0.6, 0));
  g.add(at(mesh(new THREE.IcosahedronGeometry(0.32, 0), '#7DB86E'), 0.12, 0.88, 0.05));
  g.add(at(mesh(new THREE.IcosahedronGeometry(0.2, 0), '#9CCB84'), -0.14, 1.02, -0.04));
  g.add(at(mesh(new THREE.IcosahedronGeometry(0.16, 0), '#6FA866'), 0.38, 0.14, 0.2));
  return g;
}

function bridge() {
  const g = new THREE.Group();
  const brick = '#C98B62';
  g.add(at(mesh(new THREE.BoxGeometry(1.5, 0.12, 0.5), brick), 0, 0.62, 0));
  const arch = mesh(new THREE.TorusGeometry(0.36, 0.1, 6, 18, Math.PI), '#B5764F');
  g.add(at(arch, 0, 0.18, 0));
  g.add(at(mesh(new THREE.BoxGeometry(0.26, 0.6, 0.48), brick), -0.6, 0.3, 0));
  g.add(at(mesh(new THREE.BoxGeometry(0.26, 0.6, 0.48), brick), 0.6, 0.3, 0));
  g.add(at(mesh(new THREE.BoxGeometry(1.5, 0.08, 0.06), '#E9D2B4'), 0, 0.74, 0.22));
  g.add(at(mesh(new THREE.BoxGeometry(1.5, 0.08, 0.06), '#E9D2B4'), 0, 0.74, -0.22));
  g.add(at(mesh(new THREE.BoxGeometry(1.7, 0.03, 0.7), '#7DB9D8', { transparent: true, opacity: 0.85 }), 0, 0.02, 0));
  for (const x of [-0.6, 0, 0.6]) g.add(at(mesh(new THREE.SphereGeometry(0.05, 8, 6), '#FFE7A0', { emissive: '#FFD56B', emissiveIntensity: 0.6 }), x, 0.84, 0.22));
  return g;
}

function popcorn() {
  const g = new THREE.Group();
  const seg = 12;
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2;
    const geo = new THREE.CylinderGeometry(0.42, 0.3, 0.72, 2, 1, true, a0, (Math.PI * 2) / seg);
    g.add(at(mesh(geo, i % 2 ? '#FFFFFF' : '#E0525A', { side: THREE.DoubleSide }), 0, 0.36, 0));
  }
  g.add(at(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), '#E0525A'), 0, 0.01, 0));
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39;
    const r = 0.1 + (i % 4) * 0.08;
    g.add(at(mesh(new THREE.IcosahedronGeometry(0.11, 0), i % 5 === 0 ? '#F6D77B' : '#FFF6E2'), Math.cos(a) * r, 0.76 + (i % 3) * 0.07, Math.sin(a) * r));
  }
  return g;
}

function gamepad() {
  const g = new THREE.Group();
  const body = '#3F7FB8';
  g.add(at(mesh(new THREE.BoxGeometry(0.8, 0.34, 0.3), body), 0, 0.5, 0));
  g.add(at(mesh(new THREE.CapsuleGeometry(0.17, 0.25, 4, 8), body), -0.4, 0.42, 0, 0, 0, 0.5));
  g.add(at(mesh(new THREE.CapsuleGeometry(0.17, 0.25, 4, 8), body), 0.4, 0.42, 0, 0, 0, -0.5));
  g.add(at(mesh(new THREE.BoxGeometry(0.2, 0.06, 0.06), '#EAF2FA'), -0.24, 0.52, 0.17));
  g.add(at(mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), '#EAF2FA'), -0.24, 0.52, 0.17));
  const btn = ['#F2C14E', '#7CC98A', '#E66B6B', '#8DB5F2'];
  [[0.24, 0.6], [0.32, 0.52], [0.24, 0.44], [0.16, 0.52]].forEach(([x, y], i) => g.add(at(mesh(new THREE.SphereGeometry(0.045, 8, 6), btn[i]), x, y, 0.16)));
  g.rotation.x = -0.35;
  g.position.y = 0.08;
  return g;
}

function dumbbell() {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 10), '#B8BEC6', { metalness: 0.5, roughness: 0.3 }), 0, 0.45, 0, 0, 0, Math.PI / 2));
  for (const x of [-0.42, 0.42]) {
    g.add(at(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16), '#2F8C80'), x, 0.45, 0, 0, 0, Math.PI / 2));
    g.add(at(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), '#3FB0A2'), x * 1.3, 0.45, 0, 0, 0, Math.PI / 2));
  }
  return g;
}

function books() {
  const g = new THREE.Group();
  const cols = ['#A97B26', '#D9785F', '#5B8FC9', '#7CA96B'];
  for (let i = 0; i < 4; i++) {
    const b = mesh(new THREE.BoxGeometry(0.8 - i * 0.06, 0.16, 0.56 - i * 0.03), cols[i]);
    g.add(at(b, (i % 2) * 0.05, 0.09 + i * 0.17, 0, 0, (i - 1.5) * 0.18));
    g.add(at(mesh(new THREE.BoxGeometry(0.74 - i * 0.06, 0.12, 0.02), '#FFF8EA'), (i % 2) * 0.05, 0.09 + i * 0.17, 0.28 - i * 0.015, 0, (i - 1.5) * 0.18));
  }
  return g;
}

function building() {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.BoxGeometry(1.3, 0.1, 0.8), '#E8E2D6'), 0, 0.05, 0));
  g.add(at(mesh(new THREE.BoxGeometry(1.1, 0.5, 0.62), '#F6F2EA'), 0, 0.35, -0.04));
  for (let i = 0; i < 5; i++) g.add(at(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 8), '#FFFFFF'), -0.44 + i * 0.22, 0.35, 0.3));
  g.add(at(mesh(new THREE.BoxGeometry(1.22, 0.08, 0.74), '#E3DACB'), 0, 0.64, 0));
  const roof = mesh(new THREE.ConeGeometry(0.72, 0.32, 4), '#3F6FB0');
  roof.scale.set(1, 1, 0.62);
  g.add(at(roof, 0, 0.84, 0, 0, Math.PI / 4));
  g.add(at(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), '#9AA3AD'), 0.0, 1.18, 0));
  const flag = mesh(new THREE.BoxGeometry(0.22, 0.12, 0.01), '#4E8FDF');
  flag.userData.flag = true;
  g.add(at(flag, 0.11, 1.33, 0));
  return g;
}

const BUILDERS = { cafe: cup, food: burger, park: tree, sight: bridge, cinema: popcorn, fun: gamepad, sport: dumbbell, culture: books, campus: building };

/** A model on a soft shadow disc, wrapped so it can bob and spin. */
export function makeModel(kind) {
  const root = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({ color: '#1C2230', transparent: true, opacity: 0.16, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.72, 0.84, 36),
    new THREE.MeshBasicMaterial({ color: '#4E8FDF', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  root.add(ring);
  const body = (BUILDERS[kind] || cup)();
  const float = new THREE.Group();
  float.add(body);
  root.add(float);
  root.userData = { kind, float, body, shadow, ring };
  return root;
}

/** Adds soft, friendly lighting to a scene (y is up). */
export function light(scene) {
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#B8C4D6', 1.6));
  const sun = new THREE.DirectionalLight('#FFF6E8', 2.2);
  sun.position.set(-0.6, 1, 0.8);
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#DDE8FF', 0.6);
  fill.position.set(0.8, 0.4, -0.6);
  scene.add(fill);
}
