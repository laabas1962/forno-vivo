import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { noise3, smoothstep } from './food/noise';
import { paintVertices, mesh } from './food/topas_meshes';

const C = (h) => new THREE.Color(h);

function buildFriesBowl() {
  const group = new THREE.Group();

  // Matte black ceramic cazuela / bowl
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
  const bowlGeo = new THREE.LatheGeometry(pts, 64);
  const bowlMat = new THREE.MeshPhysicalMaterial({
    color: '#17171A',
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.3,
    clearcoatRoughness: 0.28,
  });
  group.add(new THREE.Mesh(bowlGeo, bowlMat));

  // Crispy golden French fries mounded inside the bowl
  const fryMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.62,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
    sheen: 0.2,
    sheenColor: C('#FFE6A3'),
  });

  const fryCount = 42;
  for (let i = 0; i < fryCount; i++) {
    const angle = i * 2.39996; // golden angle distribution
    const radius = Math.sqrt((i + 0.5) / fryCount) * 0.96;
    const len = 0.85 + (i % 5) * 0.16;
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
    fry.position.set(
      Math.cos(angle) * radius * 0.85,
      0.42 + (1 - radius) * 0.34 + (i % 3) * 0.04,
      Math.sin(angle) * radius * 0.85
    );
    fry.rotation.set(
      (Math.sin(angle * 2) * 0.55) + 0.25,
      angle * 0.7,
      (Math.cos(angle * 3) * 0.55) - 0.15
    );
    group.add(fry);
  }

  // Melted cheddar & mozzarella cheese blanket draped over the fries
  const cheeseMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.22,
    clearcoat: 0.68,
    clearcoatRoughness: 0.14,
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
  group.add(mesh(cheeseGeo, cheeseMat));

  // Green chive / herb flecks on top of the melted cheese
  const herbMat = new THREE.MeshStandardMaterial({ color: '#2F8A43', roughness: 0.5 });
  for (let i = 0; i < 18; i++) {
    const a = i * 2.1;
    const r = 0.15 + (i / 18) * 0.72;
    const speck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.025), herbMat);
    speck.position.set(Math.cos(a) * r, 0.98 - r * 0.12, Math.sin(a) * r);
    speck.rotation.set(0.2, a, 0.15);
    group.add(speck);
  }

  return group;
}

export default function FriesCheeseModel() {
  const groupRef = useRef();
  const bowlGroup = useMemo(() => buildFriesBowl(), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const pointer = state.pointer;

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      t * 0.25 + pointer.x * 0.35,
      3.5,
      delta
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      0.34 - pointer.y * 0.12,
      3.5,
      delta
    );
    groupRef.current.position.y = -0.32 + Math.sin(t * 0.9) * 0.04;
  });

  return (
    <group ref={groupRef} scale={1.12}>
      <primitive object={bowlGroup} />
    </group>
  );
}
