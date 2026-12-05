import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createFoodMaterials } from './food/topas_materials';
import {
  createRedOnionMesh,
  createOliveMesh,
  createChorizoMesh,
  createBasilLeafMesh,
  grid,
  paintVertices,
  mesh,
} from './food/topas_meshes';
import { noise3, smoothstep } from './food/noise';

const C = (h) => new THREE.Color(h);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const rangeProgress = (p, start, end) => clamp01((p - start) / (end - start));
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function buildDoughParts() {
  const crustMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.78,
    clearcoat: 0.06,
    clearcoatRoughness: 0.55,
    sheen: 0.16,
    sheenColor: C('#F4E2C4'),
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
    col.set('#D88934');
    col.lerp(C('#B85E23'), smoothstep(0.12, 0.0, v.z));
    col.lerp(C('#F0B957'), smoothstep(-0.2, 0.45, toast) * upper * 0.45);
    col.lerp(C('#E9B765'), smoothstep(0.18, 0.32, v.z) * (1 - blister) * 0.42);
    col.lerp(C('#4A2C1C'), leopard * upper * 0.82);
    col.lerp(C('#1C120E'), blister * upper * 0.95);
  });

  const dough = grid(80, 8, (s, t) => {
    const a = s * Math.PI * 2;
    const rad = t * 1.38;
    const z = 0.045 + noise3(Math.cos(a) * t * 4, Math.sin(a) * t * 4, 2) * 0.01;
    return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
  }, new THREE.Vector3(0, 0, 1));

  paintVertices(dough, (v, col) => {
    const edge = smoothstep(0.9, 1.38, Math.hypot(v.x, v.y));
    const toast = noise3(v.x * 7, v.y * 7, 4);
    col.set('#C9833D');
    col.lerp(C('#E2A85D'), smoothstep(-0.2, 0.5, toast));
    col.lerp(C('#F0C47E'), smoothstep(0.25, 0.7, toast) * 0.35);
    col.lerp(C('#6E3A21'), edge * smoothstep(0.35, 0.72, noise3(v.x * 12, v.y * 12, 8)) * 0.7);
  });

  const lowerRim = mesh(
    new THREE.TorusGeometry(1.38, 0.105, 18, 128),
    new THREE.MeshPhysicalMaterial({
      color: '#C77935',
      roughness: 0.82,
      clearcoat: 0.05,
      clearcoatRoughness: 0.58,
    })
  );
  lowerRim.position.z = -0.015;
  lowerRim.scale.z = 0.72;

  return [mesh(crust, crustMat), mesh(dough, crustMat), lowerRim];
}

function buildSauceMesh() {
  const sauceMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.42,
    clearcoat: 0.38,
    clearcoatRoughness: 0.2,
    sheen: 0.22,
    sheenColor: C('#FFD2C4'),
  });

  const sauce = grid(110, 18, (s, t) => {
    const a = s * Math.PI * 2;
    const rho = t;
    const wob = 1 + 0.05 * noise3(Math.cos(a) * 2.1, Math.sin(a) * 2.1, 2.2);
    const rad = rho * 1.18 * wob;
    const chunk = noise3(Math.cos(a) * rho * 5.5, Math.sin(a) * rho * 5.5, 1.5);
    const z = 0.092 + Math.max(0, chunk) * 0.05 * smoothstep(0.04, 0.18, rho);
    return [Math.cos(a) * rad, Math.sin(a) * rad, z, s, t];
  }, new THREE.Vector3(0, 0, 1));

  paintVertices(sauce, (v, col) => {
    const pulp = noise3(v.x * 6.5, v.y * 6.5, 2);
    const body = noise3(v.x * 2.4, v.y * 2.4, 1);
    const cook = noise3(v.x * 3.1, v.y * 3.1, 4.2);
    col.set('#B4241A');
    col.lerp(C('#D63B27'), smoothstep(-0.35, 0.4, body) * 0.85);
    col.lerp(C('#EE7A64'), smoothstep(0.2, 0.65, pulp) * 0.45);
    col.lerp(C('#731812'), smoothstep(0.25, 0.6, cook) * 0.4);
  });

  return mesh(sauce, sauceMat);
}

function buildCheeseParts() {
  const cheeseMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.32,
    clearcoat: 0.46,
    clearcoatRoughness: 0.18,
    sheen: 0.62,
    sheenColor: C('#FFF6DE'),
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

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

  return puddles.map(([cx, cy, rx, ry, rot, seed, lift]) => {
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
      c.set('#FFF4DC');
      c.lerp(C('#F4D7A6'), smoothstep(-0.15, 0.45, browning));
      c.lerp(C('#E3A15A'), smoothstep(0.22, 0.58, browning) * 0.85);
      c.lerp(C('#B86B32'), blister * 0.8);
    });
    return mesh(geo, cheeseMat);
  });
}

function buildToppings(mats) {
  const items = [];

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
    items.push({ obj: m, baseZ: z + 0.04, baseScale: 1.15 });
  });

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
    items.push({ obj: m, baseZ: z + 0.02, baseScale: 1 });
  });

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
    items.push({ obj: m, baseZ: z, baseScale: 1.05 });
  });

  const onionCoords = [
    [-0.68, 0.68, 0.26, 0.8],
    [0.68, -0.48, 0.27, 1.4],
  ];
  onionCoords.forEach(([x, y, z, rot], i) => {
    const m = createRedOnionMesh(mats, Math.PI * 1.1, 0.26, { layers: 1, seed: i + 8 });
    m.position.set(x, y, z);
    m.rotation.set(0.15, 0.1, rot);
    items.push({ obj: m, baseZ: z, baseScale: 1 });
  });

  return items;
}

function buildDoughBall() {
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#EAD2AC',
    roughness: 0.78,
    sheen: 0.25,
    sheenColor: C('#FFF2DA'),
  });
  const geo = new THREE.SphereGeometry(0.62, 48, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = noise3(x * 3.5, y * 3.5, z * 3.5) * 0.04;
    pos.setXYZ(i, x + n, y + n, (z * 0.72) + n * 0.5);
  }
  geo.computeVertexNormals();
  return mesh(geo, mat);
}

function buildSauceDrop() {
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#C82B1E',
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
  });
  const geo = new THREE.SphereGeometry(0.28, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Slight teardrop stretch along Z
    const stretch = z > 0 ? 1 + z * 1.4 : 1;
    pos.setXYZ(i, x * (1 - Math.max(0, z) * 0.45), y * (1 - Math.max(0, z) * 0.45), z * stretch);
  }
  geo.computeVertexNormals();
  return mesh(geo, mat);
}

function buildHamoudBottle() {
  const group = new THREE.Group();

  // Iconic Hamoud Boualem glass bottle silhouette (ribbed shoulder + tall neck)
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.30, 0.0),
    new THREE.Vector2(0.34, 0.06),
    new THREE.Vector2(0.34, 0.96),
    new THREE.Vector2(0.32, 1.08),
    new THREE.Vector2(0.24, 1.24),
    new THREE.Vector2(0.145, 1.46),
    new THREE.Vector2(0.125, 1.80),
    new THREE.Vector2(0.14, 1.86),
    new THREE.Vector2(0.115, 1.89),
  ];
  const glassGeo = new THREE.LatheGeometry(pts, 48);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#1E824C',
    roughness: 0.08,
    metalness: 0.04,
    transmission: 0.58,
    thickness: 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.52,
  });
  const bottleMesh = new THREE.Mesh(glassGeo, glassMat);
  group.add(bottleMesh);

  // Subtle shoulder ring
  const ringGeo = new THREE.TorusGeometry(0.325, 0.012, 12, 48);
  const ringMesh = new THREE.Mesh(ringGeo, glassMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 1.02;
  group.add(ringMesh);

  // Inner sparkling soda
  const liquidPts = [
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(0.29, 0.05),
    new THREE.Vector2(0.29, 0.94),
    new THREE.Vector2(0.22, 1.20),
    new THREE.Vector2(0.13, 1.40),
    new THREE.Vector2(0.0, 1.40),
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidPts, 36);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: '#D8F3DC',
    roughness: 0.14,
    transparent: true,
    opacity: 0.72,
  });
  group.add(new THREE.Mesh(liquidGeo, liquidMat));

  // Authentic Hamoud Boualem wrap-around label
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  // Deep cream background
  ctx.fillStyle = '#FAF6EA';
  ctx.fillRect(0, 0, 512, 256);
  // Green & gold borders
  ctx.fillStyle = '#0D6E38';
  ctx.fillRect(0, 0, 512, 28);
  ctx.fillRect(0, 228, 512, 28);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 28, 512, 8);
  ctx.fillRect(0, 220, 512, 8);

  // Central green & gold medallion
  ctx.fillStyle = '#0D6E38';
  ctx.beginPath();
  ctx.roundRect(76, 46, 360, 164, 18);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Bold HAMOUD wordmark
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 66px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HAMOUD', 256, 108);

  // Red BOUALEM ribbon
  ctx.fillStyle = '#C81D25';
  ctx.fillRect(146, 146, 220, 34);
  ctx.fillStyle = '#FAF6EA';
  ctx.font = '800 22px Arial, sans-serif';
  ctx.fillText('BOUALEM · 1878', 256, 164);

  const labelTex = new THREE.CanvasTexture(canvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const labelGeo = new THREE.CylinderGeometry(0.344, 0.344, 0.58, 48, 1, true);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.32,
    metalness: 0.05,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.56;
  labelMesh.rotation.y = -Math.PI * 0.5;
  group.add(labelMesh);

  // Gold & green crown cap
  const capGeo = new THREE.CylinderGeometry(0.138, 0.152, 0.09, 24);
  const capMat = new THREE.MeshStandardMaterial({
    color: '#D4AF37',
    roughness: 0.24,
    metalness: 0.8,
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = 1.90;
  group.add(capMesh);

  // Upright in camera space
  group.rotation.x = Math.PI / 2;
  return group;
}

function buildFriesParts() {
  const fryMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.62,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
    sheen: 0.2,
    sheenColor: C('#FFE6A3'),
  });

  const fries = [];
  const fryCount = 38;
  for (let i = 0; i < fryCount; i++) {
    const angle = i * 2.39996;
    const radius = Math.sqrt((i + 0.5) / fryCount) * 0.92;
    const len = 0.85 + (i % 5) * 0.15;
    const thick = 0.085 + (i % 3) * 0.012;

    const geo = new THREE.BoxGeometry(thick, len, thick, 2, 8, 2);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const vx = pos.getX(v);
      const vy = pos.getY(v);
      const vz = pos.getZ(v);
      const bend = Math.sin((vy / len) * Math.PI) * (0.04 + (i % 4) * 0.015);
      pos.setXYZ(v, vx + bend, vy, vz + bend * 0.5);
    }
    geo.computeVertexNormals();
    paintVertices(geo, (p, col) => {
      const tip = smoothstep(len * 0.22, len * 0.5, Math.abs(p.y));
      const crunch = noise3(p.x * 16 + i, p.y * 8, p.z * 16);
      col.set('#F4BE42');
      col.lerp(C('#FAD86B'), smoothstep(-0.3, 0.4, crunch) * 0.45);
      col.lerp(C('#C6761F'), tip * 0.72);
      col.lerp(C('#8C4612'), smoothstep(0.35, 0.75, crunch) * tip * 0.55);
    });

    const fry = mesh(geo, fryMat);
    const targetY = 0.40 + (1 - radius) * 0.34 + (i % 3) * 0.04;
    fry.position.set(
      Math.cos(angle) * radius * 0.84,
      targetY,
      Math.sin(angle) * radius * 0.84
    );
    fry.rotation.set(
      Math.sin(angle * 2) * 0.55 + 0.25,
      angle * 0.7,
      Math.cos(angle * 3) * 0.55 - 0.15
    );
    fries.push({ obj: fry, targetY });
  }

  // Black ceramic bowl
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.05, 0.0),
    new THREE.Vector2(1.22, 0.14),
    new THREE.Vector2(1.38, 0.54),
    new THREE.Vector2(1.44, 0.62),
    new THREE.Vector2(1.34, 0.62),
    new THREE.Vector2(1.16, 0.18),
    new THREE.Vector2(0.0, 0.14),
  ];
  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 64),
    new THREE.MeshPhysicalMaterial({
      color: '#17171A',
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.3,
      clearcoatRoughness: 0.28,
    })
  );

  // Melted cheese blanket + chives
  const cheeseGroup = new THREE.Group();
  const cheeseMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.2,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    sheen: 0.5,
    sheenColor: C('#FFF4C2'),
  });
  const cheeseGeo = new THREE.SphereGeometry(1.04, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const cPos = cheeseGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    const z = cPos.getZ(i);
    const ang = Math.atan2(z, x);
    const drip = Math.max(0, Math.sin(ang * 7 + 0.5)) * 0.18 + Math.max(0, Math.cos(ang * 4)) * 0.12;
    const lump = noise3(x * 3.2, y * 3.2, z * 3.2) * 0.09;
    const scaleY = 0.38 + lump * 0.4;
    cPos.setXYZ(i, x * (1 + drip * 0.18), y * scaleY + 0.64 - drip * 0.45, z * (1 + drip * 0.18));
  }
  cheeseGeo.computeVertexNormals();
  paintVertices(cheeseGeo, (p, col) => {
    const bubble = smoothstep(0.2, 0.65, noise3(p.x * 5, p.y * 5, p.z * 5));
    const cream = noise3(p.x * 2.4, p.y * 2.4, p.z * 2.4);
    col.set('#FFAF1A');
    col.lerp(C('#FFD54F'), smoothstep(-0.2, 0.5, cream) * 0.65);
    col.lerp(C('#FFF0A8'), bubble * 0.42);
    col.lerp(C('#D96B14'), smoothstep(0.38, 0.72, noise3(p.x * 9, p.y * 9, p.z * 9)) * 0.48);
  });
  cheeseGroup.add(mesh(cheeseGeo, cheeseMat));

  const herbMat = new THREE.MeshStandardMaterial({ color: '#2F8A43', roughness: 0.5 });
  for (let i = 0; i < 16; i++) {
    const a = i * 2.1;
    const r = 0.15 + (i / 16) * 0.72;
    const speck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.025), herbMat);
    speck.position.set(Math.cos(a) * r, 0.98 - r * 0.12, Math.sin(a) * r);
    speck.rotation.set(0.2, a, 0.15);
    cheeseGroup.add(speck);
  }

  return { bowl, fries, cheeseGroup };
}

export default function PizzaAssemblyModel({ progressRef }) {
  const scenePanRef = useRef();
  const rootRef = useRef();
  const doughBallRef = useRef();
  const doughRef = useRef();
  const sauceDropRef = useRef();
  const sauceRef = useRef();
  const cheeseRefs = useRef([]);
  const toppingRefs = useRef([]);
  const cutRefs = useRef([]);
  const bottleRef = useRef();
  const bowlStationRef = useRef();
  const fryRefs = useRef([]);
  const friesCheeseRef = useRef();
  const smoothProgress = useRef(0);

  const foodMats = useMemo(() => createFoodMaterials(), []);
  const doughBall = useMemo(() => buildDoughBall(), []);
  const doughParts = useMemo(() => buildDoughParts(), []);
  const sauceDrop = useMemo(() => buildSauceDrop(), []);
  const sauceMesh = useMemo(() => buildSauceMesh(), []);
  const cheeseParts = useMemo(() => buildCheeseParts(), []);
  const toppingItems = useMemo(() => buildToppings(foodMats), [foodMats]);
  const hamoudBottle = useMemo(() => buildHamoudBottle(), []);
  const friesData = useMemo(() => buildFriesParts(), []);

  useFrame((state, delta) => {
    const target = progressRef.current ?? 0;
    smoothProgress.current = THREE.MathUtils.damp(smoothProgress.current, target, 7, delta);
    const p = smoothProgress.current;
    const t = state.clock.elapsedTime;

    // Camera pan from Pizza + Hamoud (0.00-0.62) over to the Cheese Fries Bowl (0.62-1.00)
    const pan = rangeProgress(p, 0.62, 0.72);
    const panEased = pan * pan * (3 - 2 * pan);
    if (scenePanRef.current) {
      scenePanRef.current.position.x = THREE.MathUtils.lerp(0, -6.2, panEased);
    }

    if (rootRef.current) {
      const heroTilt = rangeProgress(p, 0.50, 0.62);
      const finaleSpin = heroTilt * Math.PI * 0.85;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(-0.62, -0.36, heroTilt) + Math.sin(t * 0.6) * 0.02;
      rootRef.current.rotation.z = p * 1.15 + finaleSpin + Math.sin(t * 0.35) * 0.035;
      rootRef.current.position.x = THREE.MathUtils.lerp(-0.05, -0.58, heroTilt);
      rootRef.current.position.y = -0.08 + Math.sin(t * 0.9) * 0.03;
    }

    // Step 1 (0.00 -> 0.13): Dough ball squishes & spreads into crust
    if (doughBallRef.current && doughRef.current) {
      const ballDrop = rangeProgress(p, 0.0, 0.05);
      const spread = rangeProgress(p, 0.05, 0.13);
      doughBallRef.current.visible = spread < 0.96;
      doughBallRef.current.position.z = (1 - ballDrop) * 1.6 + 0.32 * (1 - spread);
      const xyStretch = 1 + spread * 1.35;
      const zSquish = Math.max(0.18, 1 - spread * 0.82);
      doughBallRef.current.scale.set(xyStretch, xyStretch, zSquish);

      doughRef.current.visible = spread > 0.08;
      const dEased = easeOutBack(rangeProgress(spread, 0.08, 1.0));
      doughRef.current.scale.set(0.35 + 0.65 * dEased, 0.35 + 0.65 * dEased, 0.4 + 0.6 * spread);
    }

    // Step 2 (0.12 -> 0.25): Sauce droplet falls, splashes & spreads outward
    if (sauceDropRef.current && sauceRef.current) {
      const dropP = rangeProgress(p, 0.12, 0.18);
      const spreadP = rangeProgress(p, 0.16, 0.25);
      sauceDropRef.current.visible = dropP > 0.01 && spreadP < 0.85;
      sauceDropRef.current.position.z = (1 - dropP) * 2.1 + 0.16;
      const splash = 1 + spreadP * 1.5;
      sauceDropRef.current.scale.set(splash, splash, Math.max(0.2, 1 - spreadP * 0.8));

      sauceRef.current.visible = spreadP > 0.02;
      const sEased = easeOutBack(spreadP);
      sauceRef.current.scale.set(0.08 + 0.92 * sEased, 0.08 + 0.92 * sEased, 1);
      sauceRef.current.rotation.z = (1 - spreadP) * 1.2;
    }

    // Step 3 (0.24 -> 0.37): Mozzarella puddles drop down
    cheeseParts.forEach((_, idx) => {
      const g = cheeseRefs.current[idx];
      if (!g) return;
      const start = 0.24 + (idx / cheeseParts.length) * 0.09;
      const c = rangeProgress(p, start, start + 0.05);
      g.visible = c > 0.01;
      g.position.z = (1 - c) * 2.1;
      g.scale.setScalar(0.5 + 0.5 * easeOutBack(c));
    });

    // Step 4 (0.36 -> 0.50): Toppings drop in from above
    toppingItems.forEach((item, idx) => {
      const g = toppingRefs.current[idx];
      if (!g) return;
      const start = 0.36 + (idx / toppingItems.length) * 0.10;
      const tp = rangeProgress(p, start, start + 0.05);
      g.visible = tp > 0.01;
      g.position.z = (1 - tp) * 2.45;
      g.rotation.z = (1 - tp) * (idx % 2 === 0 ? 0.8 : -0.8);
      g.scale.setScalar(0.55 + 0.45 * easeOutBack(tp));
    });

    // Step 5 (0.50 -> 0.62): Pizza gets sliced + Hamoud bottle appears
    [0, 1, 2].forEach((idx) => {
      const cut = cutRefs.current[idx];
      if (!cut) return;
      const start = 0.50 + idx * 0.025;
      const sc = rangeProgress(p, start, start + 0.04);
      cut.visible = sc > 0.01;
      cut.scale.x = sc;
    });

    if (bottleRef.current) {
      const bp = rangeProgress(p, 0.52, 0.61);
      const bEased = easeOutBack(bp);
      bottleRef.current.visible = bp > 0.01;
      bottleRef.current.position.set(2.05, -0.58 + (1 - bp) * 0.85, 0.05);
      bottleRef.current.rotation.set(-0.35, -0.25, -0.06 + Math.sin(t * 1.1) * 0.02);
      bottleRef.current.scale.setScalar(0.82 * (0.65 + 0.35 * bEased));
    }

    // Step 6 & 7 (0.68 -> 1.00): Bowl rotates, fries drop in, melted cheese pours, then bowl turns
    if (bowlStationRef.current) {
      const bowlTurn = rangeProgress(p, 0.86, 1.0);
      bowlStationRef.current.rotation.y = panEased * 0.45 + bowlTurn * Math.PI * 1.15 + Math.sin(t * 0.45) * 0.06;
      bowlStationRef.current.rotation.x = 0.36;
    }

    friesData.fries.forEach((item, idx) => {
      const g = fryRefs.current[idx];
      if (!g) return;
      const start = 0.68 + (idx / friesData.fries.length) * 0.13;
      const fp = rangeProgress(p, start, start + 0.05);
      g.visible = fp > 0.01;
      g.position.y = (1 - fp) * 2.2;
      g.scale.setScalar(0.6 + 0.4 * easeOutBack(fp));
    });

    // Step 7 (0.85 -> 1.00): Melted cheese sauce pours & drapes over the fries
    if (friesCheeseRef.current) {
      const cp = rangeProgress(p, 0.85, 0.97);
      const cEased = easeOutBack(cp);
      friesCheeseRef.current.visible = cp > 0.01;
      friesCheeseRef.current.position.y = (1 - cp) * 1.85;
      friesCheeseRef.current.scale.set(0.3 + 0.7 * cEased, 0.4 + 0.6 * cp, 0.3 + 0.7 * cEased);
    }
  });

  return (
    <group ref={scenePanRef} position={[0, 0.36, 0]}>
      <group ref={rootRef} scale={1.04}>
        {/* Matte black ceramic plate underneath the pizza */}
        <group position={[0, 0, -0.09]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
            <cylinderGeometry args={[1.92, 1.72, 0.09, 96]} />
            <meshPhysicalMaterial
              color="#151517"
              roughness={0.36}
              metalness={0.08}
              clearcoat={0.28}
              clearcoatRoughness={0.32}
            />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <torusGeometry args={[1.88, 0.055, 20, 96]} />
            <meshPhysicalMaterial
              color="#1C1C1F"
              roughness={0.32}
              metalness={0.1}
              clearcoat={0.35}
              clearcoatRoughness={0.28}
            />
          </mesh>
        </group>

        {/* Dough ball that squishes & spreads into the crust */}
        <group ref={doughBallRef}>
          <primitive object={doughBall} />
        </group>

        <group ref={doughRef}>
          {doughParts.map((part, i) => (
            <primitive key={`dough-${i}`} object={part} />
          ))}
        </group>

        {/* Tomato sauce drop + spiral spread */}
        <group ref={sauceDropRef}>
          <primitive object={sauceDrop} />
        </group>

        <group ref={sauceRef}>
          <primitive object={sauceMesh} />
        </group>

        <group>
          {cheeseParts.map((part, i) => (
            <group
              key={`cheese-${i}`}
              ref={(el) => {
                cheeseRefs.current[i] = el;
              }}
            >
              <primitive object={part} />
            </group>
          ))}
        </group>

        <group>
          {toppingItems.map((item, i) => (
            <group
              key={`topping-${i}`}
              ref={(el) => {
                toppingRefs.current[i] = el;
              }}
            >
              <primitive object={item.obj} />
            </group>
          ))}
        </group>

        {/* 3 radial slice cut seams (6 slices) */}
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle, idx) => (
          <mesh
            key={`cut-${idx}`}
            ref={(el) => {
              cutRefs.current[idx] = el;
            }}
            position={[0, 0, 0.25]}
            rotation={[0, 0, angle]}
            visible={false}
          >
            <boxGeometry args={[3.16, 0.022, 0.14]} />
            <meshStandardMaterial color="#1A0906" roughness={0.9} transparent opacity={0.78} />
          </mesh>
        ))}

        <mesh position={[0.06, -0.08, -0.22]}>
          <circleGeometry args={[1.85, 64]} />
          <meshBasicMaterial color="#0A3A3D" transparent opacity={0.32} depthWrite={false} />
        </mesh>
      </group>

      {/* Hamoud soda bottle appearing beside the pizza */}
      <group ref={bottleRef} visible={false} rotation={[-0.42, 0, 0]}>
        <primitive object={hamoudBottle} />
      </group>

      {/* Second Station (x = +6.2): Black bowl + Crispy Fries + Melted Cheese */}
      <group ref={bowlStationRef} position={[6.2, -0.45, 0]} scale={1.15}>
        <primitive object={friesData.bowl} />

        {friesData.fries.map((item, i) => (
          <group
            key={`fry-${i}`}
            ref={(el) => {
              fryRefs.current[i] = el;
            }}
            visible={false}
          >
            <primitive object={item.obj} />
          </group>
        ))}

        <group ref={friesCheeseRef} visible={false}>
          <primitive object={friesData.cheeseGroup} />
        </group>
      </group>
    </group>
  );
}
