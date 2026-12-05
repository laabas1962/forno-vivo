import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createFoodMaterials } from "./food/topas_materials";
import {
  createRedOnionMesh,
  createOliveMesh,
  createChorizoMesh,
  createBasilLeafMesh,
  grid,
  paintVertices,
  mesh,
} from "./food/topas_meshes";
import { noise3, smoothstep } from "./food/noise";

const C = (h) => new THREE.Color(h);

function sculptedPizzaParts() {
  const parts = [];

  const crustMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.78,
    clearcoat: 0.06,
    clearcoatRoughness: 0.55,
    sheen: 0.16,
    sheenColor: C("#F4E2C4"),
  });
  const sauceMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.46,
    clearcoat: 0.32,
    clearcoatRoughness: 0.22,
    sheen: 0.22,
    sheenColor: C("#FFD2C4"),
  });
  const cheeseMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.32,
    clearcoat: 0.46,
    clearcoatRoughness: 0.18,
    sheen: 0.62,
    sheenColor: C("#FFF6DE"),
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const R = 1.46;
  const crust = grid(168, 28, (s, t) => {
    const a = s * Math.PI * 2;
    const bubbles =
      0.52 * Math.sin(a * 4.6 + 0.4) ** 2 +
      0.3 * Math.sin(a * 9.2 + 1.3) ** 2 +
      0.16 * Math.max(0, noise3(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0.6));
    const puff = 0.78 + bubbles;
    const phi = t * Math.PI * 2;
    const rx = 0.175 * puff;
    const ry = 0.145 * puff;
    let px = Math.cos(phi) * rx;
    let py = Math.sin(phi) * ry;
    if (py < 0) py *= 0.42;
    const roll = smoothstep(0, 0.1, py) * 0.045 * puff;
    const rad = R + px - roll;
    const z = py + 0.07;
    return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
  }, (c) => {
    const a = Math.atan2(c.y, c.x);
    return new THREE.Vector3(c.x - Math.cos(a) * R, c.y - Math.sin(a) * R, c.z - 0.07);
  });
  paintVertices(crust, (v, col) => {
    const a = Math.atan2(v.y, v.x);
    const upper = smoothstep(0.02, 0.14, v.z);
    const blister = smoothstep(0.38, 0.58, noise3(Math.cos(a) * 13, Math.sin(a) * 13, v.z * 4));
    const leopard = smoothstep(0.48, 0.72, noise3(Math.cos(a) * 21 + 3, Math.sin(a) * 21, 7));
    const toast = noise3(Math.cos(a) * 6, Math.sin(a) * 6, v.z * 2);
    col.set("#D88934");
    col.lerp(C("#B85E23"), smoothstep(0.12, 0.0, v.z));
    col.lerp(C("#F0B957"), smoothstep(-0.2, 0.45, toast) * upper * 0.45);
    col.lerp(C("#E9B765"), smoothstep(0.18, 0.32, v.z) * (1 - blister) * 0.42);
    col.lerp(C("#4A2C1C"), leopard * upper * 0.82);
    col.lerp(C("#1C120E"), blister * upper * 0.95);
  });
  parts.push(mesh(crust, crustMat));

  const dough = grid(80, 8, (s, t) => {
    const a = s * Math.PI * 2;
    const rad = t * 1.38;
    const z = 0.045 + noise3(Math.cos(a) * t * 4, Math.sin(a) * t * 4, 2) * 0.01;
    return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
  }, new THREE.Vector3(0, 0, 1));
  paintVertices(dough, (v, col) => {
    const edge = smoothstep(0.9, 1.38, Math.hypot(v.x, v.y));
    const toast = noise3(v.x * 7, v.y * 7, 4);
    col.set("#C9833D");
    col.lerp(C("#E2A85D"), smoothstep(-0.2, 0.5, toast));
    col.lerp(C("#F0C47E"), smoothstep(0.25, 0.7, toast) * 0.35);
    col.lerp(C("#6E3A21"), edge * smoothstep(0.35, 0.72, noise3(v.x * 12, v.y * 12, 8)) * 0.7);
  });
  parts.push(mesh(dough, crustMat));

  // Warm baked lower rim: a visible toasted band beneath the raised crust.
  const lowerRim = mesh(
    new THREE.TorusGeometry(1.38, 0.105, 18, 128),
    new THREE.MeshPhysicalMaterial({
      color: "#C77935",
      roughness: 0.82,
      clearcoat: 0.05,
      clearcoatRoughness: 0.58,
    })
  );
  lowerRim.position.z = -0.015;
  lowerRim.scale.z = 0.72;
  lowerRim.castShadow = true;
  lowerRim.receiveShadow = true;
  parts.push(lowerRim);

  const sauce = grid(110, 18, (s, t) => {
    const a = s * Math.PI * 2;
    const rho = t;
    const wob = 1 + 0.05 * noise3(Math.cos(a) * 2.1, Math.sin(a) * 2.1, 2.2);
    const rad = rho * 1.14 * wob;
    const chunk = noise3(Math.cos(a) * rho * 5.5, Math.sin(a) * rho * 5.5, 1.5);
    const z = 0.09 + Math.max(0, chunk) * 0.05 * smoothstep(0.04, 0.18, rho);
    return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
  }, new THREE.Vector3(0, 0, 1));
  paintVertices(sauce, (v, col) => {
    const pulp = noise3(v.x * 6.5, v.y * 6.5, 2);
    const body = noise3(v.x * 2.4, v.y * 2.4, 1);
    const cook = noise3(v.x * 3.1, v.y * 3.1, 4.2);
    col.set("#A33826");
    col.lerp(C("#C55238"), smoothstep(-0.35, 0.4, body) * 0.85);
    col.lerp(C("#E39A82"), smoothstep(0.2, 0.65, pulp) * 0.55);
    col.lerp(C("#6A241C"), smoothstep(0.25, 0.6, cook) * 0.4);
  });
  parts.push(mesh(sauce, sauceMat));

  const puddles = [
    [0.02, 0.05, 0.72, 0.56, 0.4, 1, 0.145],
    [-0.42, 0.38, 0.48, 0.36, 1.1, 2, 0.15],
    [0.46, 0.32, 0.5, 0.34, 2.2, 3, 0.15],
    [0.28, -0.4, 0.52, 0.36, 0.7, 4, 0.152],
    [-0.5, -0.28, 0.44, 0.32, 2.5, 5, 0.148],
    [0.62, -0.05, 0.32, 0.26, 1.4, 6, 0.155],
    [-0.12, 0.62, 0.34, 0.26, 0.2, 7, 0.156],
    [-0.05, -0.62, 0.3, 0.24, 1.8, 8, 0.154],
  ];
  puddles.forEach(([cx, cy, rx, ry, rot, seed, lift]) => {
    const geo = new THREE.CircleGeometry(1, 48);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const a = Math.atan2(v.y, v.x);
      const rho = Math.min(1, Math.hypot(v.x, v.y));
      const wob = 1 + 0.2 * noise3(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6, seed * 0.2);
      const lx = Math.cos(a) * rho * rx * wob;
      const ly = Math.sin(a) * rho * ry * (0.82 + 0.28 * noise3(seed, Math.sin(a) * 2, Math.cos(a) * 2));
      const x = cx + lx * Math.cos(rot) - ly * Math.sin(rot);
      const y = cy + lx * Math.sin(rot) + ly * Math.cos(rot);
      const edge = smoothstep(0.55, 1, rho);
      const blister = Math.max(0, noise3(x * 5.5 + seed, y * 5.5, 2));
      const z = lift + (1 - edge) * 0.06 + blister * blister * 0.028;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    paintVertices(geo, (p, c) => {
      const browning = noise3(p.x * 4.5 + seed, p.y * 4.5, 3);
      const blister = smoothstep(0.32, 0.62, noise3(p.x * 8.5, p.y * 8.5, seed));
      c.set("#FFF4DC");
      c.lerp(C("#F4D7A6"), smoothstep(-0.15, 0.45, browning));
      c.lerp(C("#E3A15A"), smoothstep(0.22, 0.58, browning) * 0.85);
      c.lerp(C("#B86B32"), blister * 0.8);
    });
    parts.push(mesh(geo, cheeseMat));
  });

  return parts;
}

function GourmetToppings({ mats }) {
  const toppings = useMemo(() => {
    const items = [];

    // 1. Cured Pepperoni / Chorizo cups with oily shine
    const pepCoords = [
      [-0.68, 0.38, 0.22, 0.4],
      [-0.15, 0.72, 0.23, 1.2],
      [0.55, 0.48, 0.22, 2.1],
      [0.72, -0.25, 0.23, 0.8],
      [0.22, -0.65, 0.22, 2.9],
      [-0.52, -0.52, 0.23, 1.7],
      [0.05, 0.08, 0.235, 0.3],
    ];
    pepCoords.forEach(([x, y, z, rot], i) => {
      const m = createChorizoMesh(mats, 0.16, i + 10);
      m.position.set(x, y, z + 0.04);
      m.rotation.set(-Math.PI / 2 + (i % 3) * 0.08, 0.12, rot);
      m.scale.setScalar(1.15);
      items.push({ key: `pep-${i}`, obj: m });
    });

    // 2. Fresh Curved Basil leaves
    const basilCoords = [
      [-0.38, 0.58, 0.25, 0.6],
      [0.25, 0.35, 0.26, 2.4],
      [0.58, 0.12, 0.25, 1.1],
      [-0.18, -0.68, 0.25, 3.2],
      [0.45, -0.48, 0.26, 4.3],
      [-0.62, -0.15, 0.25, 0.2],
    ];
    basilCoords.forEach(([x, y, z, rot], i) => {
      const m = createBasilLeafMesh(mats, i % 2 ? 0.3 : 0.22);
      m.position.set(x, y, z + 0.02);
      m.rotation.set(0.1, 0.15, rot);
      items.push({ key: `basil-${i}`, obj: m });
    });

    // 3. Olives (Kalamata & stuffed green)
    const oliveCoords = [
      [-0.18, -0.15, 0.27, false],
      [0.36, 0.68, 0.28, true],
      [-0.72, -0.38, 0.27, true],
      [0.72, -0.52, 0.28, false],
    ];
    oliveCoords.forEach(([x, y, z, green], i) => {
      const m = createOliveMesh(mats, { green, seed: i + 3 });
      m.position.set(x, y, z);
      m.rotation.set(0.2, i * 0.9, i * 1.5);
      m.scale.setScalar(1.05);
      items.push({ key: `olive-${i}`, obj: m });
    });

    // 4. Red Onion Slivers
    const onionCoords = [
      [-0.68, 0.68, 0.26, 0.8],
      [0.68, -0.48, 0.27, 1.4],
    ];
    onionCoords.forEach(([x, y, z, rot], i) => {
      const m = createRedOnionMesh(mats, Math.PI * 1.1, 0.26, { layers: 1, seed: i + 8 });
      m.position.set(x, y, z);
      m.rotation.set(0.15, 0.1, rot);
      items.push({ key: `onion-${i}`, obj: m });
    });

    return items;
  }, [mats]);

  return (
    <group>
      {toppings.map((t) => (
        <primitive key={t.key} object={t.obj} />
      ))}
    </group>
  );
}

export default function PizzaModel({ compact = false }) {
  const group = useRef();
  const foodMats = useMemo(() => createFoodMaterials(), []);
  const pizzaParts = useMemo(() => sculptedPizzaParts(), []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const pointer = state.pointer;
    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      Math.sin(t * 0.18) * 0.035 + pointer.x * 0.055,
      3.2, delta
    );
      group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -0.34 - pointer.y * 0.04,
      3, delta
    );
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      (compact ? -0.18 : -0.02) + Math.sin(t * 0.7) * 0.045,
      3, delta
    );
  });

  return (
    <group ref={group} scale={compact ? 0.58 : 0.64}>
      {pizzaParts.map((part, i) => (
        <primitive key={`pie-${i}`} object={part} />
      ))}
      <GourmetToppings mats={foodMats} />

      {/* Ambient shadow underneath */}
      <mesh position={[0.08, -0.10, -0.18]} rotation={[0, 0, 0]}>
        <circleGeometry args={[1.85, 64]} />
        <meshBasicMaterial color="#2B0508" transparent opacity={0.3} depthWrite={false} />
      </mesh>
    </group>
  );
}
