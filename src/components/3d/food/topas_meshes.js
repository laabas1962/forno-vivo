/**
 * Procedural Food Meshes sculpted directly in code with vertex math & vertex colors
 * Exact Topas architecture
 */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { noise3, smoothstep, lerp } from './noise';

const C = (h) => new THREE.Color(h);

export function smooth(geo) {
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  return mergeVertices(geo, 1e-4);
}

export function eachVertex(geo, fn) {
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    fn(v, i);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  p.needsUpdate = true;
}

export function paintVertices(geo, fn) {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    fn(v, c, i);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

export function grid(nu, nv, fn, out) {
  const pos = [];
  const uv = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const [x, y, z, u, v] = fn(i / nu, j / nv);
      pos.push(x, y, z);
      uv.push(u, v);
    }
  }
  const index = [];
  const row = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * row + i;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const p = g.attributes.position;
  const k = Math.floor(index.length / 6) * 3;
  const A = new THREE.Vector3().fromBufferAttribute(p, index[k]);
  const B = new THREE.Vector3().fromBufferAttribute(p, index[k + 1]);
  const Cc = new THREE.Vector3().fromBufferAttribute(p, index[k + 2]);
  const n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(Cc, A));
  const centre = A.clone().add(B).add(Cc).divideScalar(3);
  const want = typeof out === 'function' ? out(centre) : out;
  if (n.dot(want) < 0) {
    for (let t = 0; t < index.length; t += 3) [index[t + 1], index[t + 2]] = [index[t + 2], index[t + 1]];
    g.setIndex(index);
  }
  g.computeVertexNormals();
  return g;
}

export function mesh(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** 1. Shrimp sculpted with CatmullRom tube & vertex color shading */
export function createShrimpMesh(mats, seed = 6) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const a = THREE.MathUtils.degToRad(215 - i * 23);
    const rr = 0.2 - i * 0.004;
    pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, (i / 12 - 0.5) * 0.05));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const TS = 110;
  const RS = 22;
  const geo = new THREE.TubeGeometry(curve, TS, 1, RS, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const out = new THREE.Vector3();
  const SEG = 6.5;
  const profile = (t) => {
    let r = lerp(0.118, 0.032, t ** 1.15);
    r *= 1 + 0.07 * Math.sin(t * Math.PI * SEG * 2) ** 2;
    if (t < 0.09) r *= Math.sqrt(1 - (1 - t / 0.09) ** 2);
    if (t > 0.96) r *= Math.sqrt(Math.max(0, 1 - ((t - 0.96) / 0.04) ** 2));
    return Math.max(r, 0.0005);
  };
  for (let i = 0; i <= TS; i++) {
    const t = i / TS;
    curve.getPointAt(t, c);
    const r = profile(t);
    for (let j = 0; j <= RS; j++) {
      const k = i * (RS + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c);
      v.z *= 0.82;
      v.multiplyScalar(r).add(c);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();

  const belly = C('#FADCCB');
  const mid = C('#F6A27C');
  const back = C('#EC6638');
  const band = C('#C93A17');
  paintVertices(geo, (p, col, idx) => {
    const t = Math.floor(idx / (RS + 1)) / TS;
    curve.getPointAt(t, c);
    out.set(c.x, c.y, 0).normalize();
    const d = p.clone().sub(c).normalize().dot(out);
    col.copy(belly).lerp(mid, smoothstep(-0.6, 0.1, d)).lerp(back, smoothstep(0.1, 0.75, d));
    const ring = Math.abs(Math.sin(t * Math.PI * SEG));
    col.lerp(band, smoothstep(0.86, 1, 1 - ring) * smoothstep(-0.1, 0.5, d) * 0.65);
    col.lerp(C('#F8C1A6'), (1 - smoothstep(0, 0.12, t)) * 0.4);
  });
  const g = new THREE.Group();
  g.add(mesh(geo, mats.glossy));

  // Three-lobed tail fan
  const end = curve.getPointAt(1);
  const tan = curve.getTangentAt(1);
  const lobe = new THREE.SphereGeometry(1, 20, 12);
  lobe.scale(0.045, 0.085, 0.014);
  lobe.translate(0, 0.07, 0);
  const tc = C('#E2532A');
  const tip = C('#F7A27F');
  paintVertices(lobe, (p, col) => col.copy(tc).lerp(tip, smoothstep(0.06, 0.15, p.y)));
  lobe.computeVertexNormals();
  const fan = new THREE.Group();
  for (const a of [-0.55, 0, 0.55]) {
    const l = mesh(lobe, mats.glossy);
    l.rotation.z = a;
    fan.add(l);
  }
  fan.position.copy(end);
  fan.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
  g.add(fan);
  return g;
}

/** 2. Red Onion Ring with layered concentric walls and gradient colors */
export function createRedOnionMesh(mats, arc = Math.PI * 1.35, R = 0.34, { layers = 2, seed = 4 } = {}) {
  const outer = C('#43062F');
  const ring = C('#9A2468');
  const inner = C('#F4E2EA');
  const g = new THREE.Group();
  for (let L = 0; L < layers; L++) {
    const RR = R - L * 0.075;
    const a0 = L * 0.35;
    const span = arc - L * 0.5;
    const w = 0.05;
    const hh = 0.014;
    const geo = grid(Math.round(48 * span / Math.PI), 16, (s, t) => {
      const al = a0 + s * span;
      const ph = t * Math.PI * 2;
      const end = Math.sqrt(Math.max(0, Math.min(1, s / 0.03, (1 - s) / 0.03)));
      const cx = Math.sign(Math.cos(ph)) * Math.abs(Math.cos(ph)) ** 0.45 * w * end;
      const cz = Math.sign(Math.sin(ph)) * Math.abs(Math.sin(ph)) ** 0.45 * hh * (0.4 + 0.6 * end);
      const wob = 1 + 0.015 * noise3(Math.cos(al) * 3 + seed, Math.sin(al) * 3, L);
      const rad = RR * wob + cx;
      return [Math.cos(al) * rad, Math.sin(al) * rad, cz, s, t];
    }, (c) => {
      const al = Math.atan2(c.y, c.x);
      return new THREE.Vector3(c.x - Math.cos(al) * RR, c.y - Math.sin(al) * RR, c.z);
    });
    paintVertices(geo, (v, c) => {
      const k = (Math.hypot(v.x, v.y) - RR) / w;
      c.copy(inner).lerp(ring, smoothstep(-0.25, 0.25, k)).lerp(outer, smoothstep(0.4, 0.75, k));
    });
    g.add(mesh(geo, mats.onion));
  }
  return g;
}

/** 3. Kalamata / Green Olive with pitted crater and pimento core */
export function createOliveMesh(mats, { green = false, seed = 2 } = {}) {
  const geo = smooth(new THREE.SphereGeometry(1, 48, 32));
  const RX = 0.2;
  const RY = 0.142;
  eachVertex(geo, (v) => {
    const n = v.x;
    const crater = smoothstep(0.72, 0.98, n) * (green ? 0.1 : 0.05);
    const wrinkle = 0.006 * noise3(v.x * 5 + seed, v.y * 5, v.z * 5);
    v.set((v.x * RX - crater) * (1 + wrinkle), v.y * RY * (1 + wrinkle), v.z * RY * (1 + wrinkle));
  });
  geo.computeVertexNormals();
  const a = green ? C('#5F6E1C') : C('#151012');
  const b = green ? C('#7C8A2A') : C('#2A2024');
  const lip = green ? C('#A3A458') : C('#0D0909');
  paintVertices(geo, (v, c) => {
    c.copy(a).lerp(b, noise3(v.x * 6 + seed, v.y * 6, v.z * 6) * 0.5 + 0.5);
    c.lerp(lip, smoothstep(0.14, 0.19, v.x) * (green ? 0.6 : 0.8));
  });
  const g = new THREE.Group();
  g.add(mesh(geo, mats.glossy));
  if (green) {
    const p = smooth(new THREE.SphereGeometry(0.06, 24, 16));
    eachVertex(p, (v) => {
      v.x *= 0.7;
      v.multiplyScalar(1 + 0.15 * noise3(v.x * 60, v.y * 60, v.z * 60));
    });
    p.computeVertexNormals();
    const pim = mesh(p, mats.pimento);
    pim.position.x = RX - 0.075;
    g.add(pim);
  }
  return g;
}

/** 4. Chorizo / Pepperoni slice with bulging skin and curl */
export function createChorizoMesh(mats, r = 0.21, seed = 5) {
  const th = r * 0.24;
  const bulge = th * 0.3;
  const curl = r * 0.08;
  const Rr = (a) => r * (1 + 0.035 * noise3(Math.cos(a) * 2 + seed, Math.sin(a) * 2, seed));
  const face = (side) =>
    grid(64, 12, (s, t) => {
      const a = s * Math.PI * 2;
      const rr = t * Rr(a);
      const x = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      const y = side * th / 2 + curl * t * t + (t < 1 ? side * 0.004 * noise3(x * 30, z * 30, side) : 0);
      return [x, y, z, 0.5 + x / (2 * r) * 0.97, 0.5 + z / (2 * r) * 0.97];
    }, new THREE.Vector3(0, side, 0));
  const skin = grid(64, 6, (s, t) => {
    const a = s * Math.PI * 2;
    const ph = -Math.PI / 2 + t * Math.PI;
    const rr = Rr(a) + bulge * Math.cos(ph);
    return [Math.cos(a) * rr, Math.sin(ph) * th / 2 + curl, Math.sin(a) * rr, s, t];
  }, (c) => new THREE.Vector3(c.x, 0, c.z));
  const geo = mergeGeometries([mergeGeometries([face(1), face(-1)]), skin], true);
  const m = new THREE.Mesh(geo, [mats.chorizoCut, mats.chorizoSkin]);
  m.castShadow = true;
  return m;
}

/** 5. Basil Leaf sculpted with vein curvature */
export function createBasilLeafMesh(mats, size = 0.26) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -size);
  shape.bezierCurveTo(-size * 0.85, -size * 0.4, -size * 0.7, size * 0.6, 0, size * 1.1);
  shape.bezierCurveTo(size * 0.7, size * 0.6, size * 0.85, -size * 0.4, 0, -size);
  const geo = new THREE.ShapeGeometry(shape, 24);
  eachVertex(geo, (v) => {
    // Curl leaf along spine
    const distFromCenter = Math.abs(v.x);
    const zOffset = Math.sin(distFromCenter * 8) * 0.02 - (v.y / size) * 0.015;
    v.z += zOffset;
  });
  geo.computeVertexNormals();

  const cInner = C('#2F702D');
  const cOuter = C('#1F4D1E');
  paintVertices(geo, (v, c) => {
    c.copy(cInner).lerp(cOuter, Math.hypot(v.x, v.y) / size);
  });
  return mesh(geo, mats.veg);
}

/** 6. Full lemon slice: segmented pulp, white pith, dimpled rind, seeds. */
export function createLemonSliceMesh(mats, r = 0.28) {
  const th = r * 0.22;
  const SEG = r > 0.27 ? 10 : 9;
  const phase = r * 9.1;
  const pulpR = r * 0.78;
  const pithR = r * 0.905;
  const g = new THREE.Group();

  const profile = (a, rho, side) => {
    let ang = a + phase;
    ang = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const segF = (ang / (Math.PI * 2)) * SEG;
    const seg = Math.floor(segF);
    const frac = segF - seg;
    const distMem = Math.min(frac, 1 - frac);
    const membrane = Math.exp(-((distMem / 0.042) ** 2));
    const cells = noise3(Math.cos(a) * (3 + rho * 18), Math.sin(a) * (3 + rho * 18), side * 2.4 + phase);
    const dome = 1 - rho * rho * 0.42;
    const core = smoothstep(0.16, 0.02, rho);
    const z = side * (
      th * (0.3 * dome + membrane * 0.16 + core * 0.04)
      + cells * th * 0.05 * (1 - membrane * 0.65)
    );
    return { z, membrane, seg, cells, core };
  };

  const tones = ['#F0D45A', '#E7C843', '#F6E48C', '#E2C13A', '#F3D766', '#EBD056'];
  const paintPulp = (geo, side) => {
    paintVertices(geo, (v, c) => {
      const rho = Math.min(1, Math.hypot(v.x, v.y) / pulpR);
      const info = profile(Math.atan2(v.y, v.x), rho, side);
      c.copy(C(tones[info.seg % tones.length]));
      c.lerp(C('#FFF8DC'), info.membrane * 0.94);
      c.lerp(C('#FBF4D2'), info.core * 0.72);
      const n = info.cells;
      c.lerp(C('#FFF8C9'), smoothstep(0.05, 0.45, n) * 0.42 * (1 - info.membrane));
      c.lerp(C('#CFA62A'), smoothstep(0.08, 0.5, -n) * 0.38 * (1 - info.membrane));
      if (side < 0) c.multiplyScalar(0.82);
    });
  };

  const face = (side) => {
    const geo = grid(120, 22, (s, t) => {
      const a = s * Math.PI * 2;
      const rho = t;
      const info = profile(a, rho, side);
      const rad = rho * pulpR * (1 - info.membrane * 0.012);
      return [Math.cos(a) * rad, Math.sin(a) * rad, info.z, s, t];
    }, new THREE.Vector3(0, 0, side));
    paintPulp(geo, side);
    return geo;
  };

  const pulpWall = grid(120, 3, (s, t) => {
    const a = s * Math.PI * 2;
    const info = profile(a, 1, 1);
    const z = (t - 0.5) * Math.abs(info.z) * 2;
    return [Math.cos(a) * pulpR, Math.sin(a) * pulpR, z, s, t];
  }, (c) => new THREE.Vector3(c.x, c.y, 0));
  paintPulp(pulpWall, 1);

  const pithCap = (side) => {
    const geo = grid(100, 5, (s, t) => {
      const a = s * Math.PI * 2;
      const rad = pulpR * 0.99 + t * (pithR - pulpR * 0.99);
      const edge = profile(a, 1, side);
      const spongy = noise3(Math.cos(a) * 16, Math.sin(a) * 16, t * 3 + side) * th * 0.025;
      const z = edge.z * (1 - t * 0.25) + side * spongy;
      return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
    }, new THREE.Vector3(0, 0, side));
    paintVertices(geo, (v, c) => {
      const n = noise3(v.x * 30, v.y * 30, side);
      c.set('#F7F2E6');
      c.lerp(C('#E6D9C4'), smoothstep(0.15, 0.55, Math.abs(n)) * 0.55);
    });
    return geo;
  };

  const rind = grid(140, 18, (s, t) => {
    const a = s * Math.PI * 2;
    const phi = t * Math.PI;
    const pores = noise3(Math.cos(a) * 26, Math.sin(a) * 26, Math.cos(phi) * 5);
    const big = noise3(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 1.3);
    const outer = r * (1 + big * 0.018 + pores * 0.011);
    const rad = (pithR - r * 0.01) + (outer - pithR) * Math.sin(phi);
    const z = Math.cos(phi) * th * 0.58;
    return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
  }, (c) => new THREE.Vector3(c.x, c.y, 0));
  paintVertices(rind, (v, c) => {
    const a = Math.atan2(v.y, v.x);
    const pore = smoothstep(0.18, 0.55, noise3(Math.cos(a) * 34, Math.sin(a) * 34, v.z * 8));
    const blush = noise3(Math.cos(a) * 5, Math.sin(a) * 5, 2);
    c.set('#F2C63C');
    c.lerp(C('#E2A820'), smoothstep(0.05, -0.08, v.z));
    c.lerp(C('#C98A10'), pore * 0.72);
    c.lerp(C('#FFE98A'), smoothstep(0.08, 0.2, v.z) * (1 - pore) * 0.35);
    c.lerp(C('#D7C15A'), smoothstep(0.2, 0.55, blush) * 0.18);
  });

  g.add(mesh(face(1), mats.lemonFlesh));
  g.add(mesh(face(-1), mats.lemonFlesh));
  g.add(mesh(pulpWall, mats.lemonFlesh));
  g.add(mesh(pithCap(1), mats.lemonPith));
  g.add(mesh(pithCap(-1), mats.lemonPith));
  g.add(mesh(rind, mats.lemonRind));

  const seedCount = r > 0.27 ? 3 : 2;
  for (let i = 0; i < seedCount; i++) {
    const a = phase + 0.7 + i * (Math.PI * 2 / SEG) * 3.1;
    const dist = pulpR * (0.42 + (i % 2) * 0.16);
    const seed = new THREE.SphereGeometry(r * 0.042, 14, 10);
    seed.scale(1.75, 0.62, 0.48);
    const sm = mesh(seed, mats.lemonSeed);
    const info = profile(a, dist / pulpR, 1);
    sm.position.set(Math.cos(a) * dist, Math.sin(a) * dist, Math.max(0.01, info.z) + r * 0.012);
    sm.rotation.z = a + 0.4;
    g.add(sm);
  }

  g.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

/** 7. Floating Swiss/Topas-style cheese piece */
export function createCheeseMesh(mats, seed = 2) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.28, -0.16);
  shape.lineTo(0.28, -0.16);
  shape.lineTo(0.13, 0.20);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.018,
    bevelThickness: 0.018,
  });
  geo.translate(0, 0, -0.08);
  geo.computeVertexNormals();

  const wedge = mesh(geo, mats.cheese);
  wedge.rotation.z = (seed % 5 - 2) * 0.055;
  g.add(wedge);

  const r = seed * 0.731;
  const holes = [
    [-0.12, 0.02, 0.035],
    [0.10, 0.05, 0.028],
    [0.03, -0.08, 0.024],
  ];
  holes.forEach(([x, y, size], i) => {
    const hole = mesh(
      new THREE.SphereGeometry(size, 18, 12),
      mats.cheeseHole
    );
    hole.scale.set(1.25, 0.72, 0.28);
    hole.position.set(
      x + Math.sin(r + i) * 0.008,
      y + Math.cos(r * i) * 0.008,
      0.088
    );
    g.add(hole);
  });

  return g;
}
