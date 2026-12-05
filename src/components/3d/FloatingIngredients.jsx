import React, { useMemo, useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createFoodMaterials } from "./food/topas_materials";
import {
  createShrimpMesh,
  createRedOnionMesh,
  createOliveMesh,
  createChorizoMesh,
  createBasilLeafMesh,
  createLemonSliceMesh,
  createCheeseMesh,
} from "./food/topas_meshes";
import { rng } from "./food/noise";

export default function FloatingIngredients() {
  const { scene, camera, pointer } = useThree();
  const mouseWorld = useRef(new THREE.Vector3(99, 99, 0));
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const groupRef = useRef();

  const mats = useMemo(() => createFoodMaterials(), []);

  // Build the array of procedurally sculpted items (Topas style)
  const orbitItems = useMemo(() => {
    const r = rng(77);
    const box = new THREE.Box3();
    const sphere = new THREE.Sphere();

    const meshes = [
      createShrimpMesh(mats, 53),
      createShrimpMesh(mats, 54),
      createRedOnionMesh(mats, Math.PI * 1.35, 0.32, { layers: 2, seed: 4 }),
      createRedOnionMesh(mats, Math.PI * 2, 0.24, { seed: 6 }),
      createOliveMesh(mats, { seed: 2 }),
      createOliveMesh(mats, { green: true, seed: 3 }),
      createChorizoMesh(mats, 0.22, 5),
      createChorizoMesh(mats, 0.18, 9),
      createLemonSliceMesh(mats, 0.3),
      createLemonSliceMesh(mats, 0.24),
      createCheeseMesh(mats, 21),
      createCheeseMesh(mats, 32),
      createBasilLeafMesh(mats, 0.28),
      createBasilLeafMesh(mats, 0.22),
      createOliveMesh(mats, { seed: 7 }),
      createChorizoMesh(mats, 0.24, 12),
    ];

    // Scales
    meshes[0].scale.multiplyScalar(1.6);
    meshes[1].scale.multiplyScalar(1.3);
    meshes[4].scale.multiplyScalar(1.1);
    meshes[5].scale.multiplyScalar(1.1);
    meshes[6].scale.multiplyScalar(1.6);
    meshes[7].scale.multiplyScalar(1.6);
    meshes[10].scale.multiplyScalar(1.35);
    meshes[11].scale.multiplyScalar(1.12);
    meshes[12].scale.multiplyScalar(1.4);
    meshes[13].scale.multiplyScalar(1.2);
    meshes[14].scale.multiplyScalar(1.1);
    meshes[15].scale.multiplyScalar(1.5);
    meshes[8].userData.isLemon = true;
    meshes[9].userData.isLemon = true;
    meshes[8].scale.multiplyScalar(1.7);
    meshes[9].scale.multiplyScalar(1.48);

    return meshes.map((m, i, all) => {
      box.setFromObject(m).getBoundingSphere(sphere);
      const a = (i / all.length) * Math.PI * 2 + r() * 0.3;
      return {
        mesh: m,
        baseScale: m.scale.clone(),
        index: i,
        a,
        isLemon: m.userData.isLemon,
        rad: 2.6 + r() * 1.2,
        y: -1.2 + r() * 2.8,
        sp: (0.08 + r() * 0.1) * (r() < 0.5 ? -1 : 1),
        ph: r() * 6,
        rot: new THREE.Vector3(),
        rot0: m.userData.isLemon
          ? new THREE.Vector3(0.42, i === 8 ? 0.35 : -0.28, i === 8 ? -0.55 : 0.62)
          : new THREE.Vector3((r() - 0.5) * 1.6, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6),
        s: 0.9 + r() * 0.5,
        r0: sphere.radius * 0.82,
        off: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        pos: new THREE.Vector3(),
        cr: 0,
      };
    });
  }, [mats]);

  // Exact Topas impulse push
  const push = (o, nx, ny, nz, depth, strength) => {
    o.off.x += nx * depth;
    o.off.y += ny * depth;
    o.off.z += nz * depth;
    o.vel.x += nx * depth * strength;
    o.vel.y += ny * depth * strength;
    o.vel.z += nz * depth * strength;
    o.rot.x += (Math.random() - 0.5) * depth * 8;
    o.rot.z += (Math.random() - 0.5) * depth * 8;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const hero = document.getElementById('hero');
    const scrollProgress = hero
      ? THREE.MathUtils.clamp(window.scrollY / (hero.offsetHeight * 0.82), 0, 1)
      : 0;
    const lift = scrollProgress * scrollProgress * 6.2;
    const scrollScale = 1 - scrollProgress * 0.14;

    // 1. Raycast cursor to plane Z = 0
    raycaster.setFromCamera(pointer, camera);
    if (!raycaster.ray.intersectPlane(plane, mouseWorld.current)) {
      mouseWorld.current.set(99, 99, 0);
    }

    // 2. Physics damping & integration
    const damp = Math.exp(-dt * 3.2);
    const home = Math.exp(-dt * 0.9);

    for (const o of orbitItems) {
      const a = o.a + t * o.sp;
      const rad = o.rad;
      o.vel.multiplyScalar(damp);
      o.off.addScaledVector(o.vel, dt).multiplyScalar(home);
      if (o.isLemon) {
        const left = o.index === 8;
        o.pos.set(
          (left ? -1.48 : 1.58) + Math.sin(t * 0.28 + o.ph) * 0.05,
          (left ? -0.95 : 1.05) + Math.sin(t * 0.62 + o.ph) * 0.05 + lift,
          0.62
        ).add(o.off);
      } else {
        o.pos.set(
          Math.cos(a) * rad,
          o.y + Math.sin(t * 0.9 + o.ph) * 0.18 + lift,
          Math.sin(a) * rad * 0.55 - 0.2
        ).add(o.off);
      }
      o.cr = o.r0 * o.s;

      // 3. Exact Topas cursor contact test:
      // Only when distance < collision radius + 0.55 do we apply push impulse!
      const dx = o.pos.x - mouseWorld.current.x;
      const dy = o.pos.y - mouseWorld.current.y;
      const d = Math.hypot(dx, dy);
      const min = o.cr + 0.42;

      if (d < min && d > 1e-4) {
        const nx = dx / d;
        const ny = dy / d;
        push(o, nx, ny, 0, (min - d) * 0.6, 14);
      }

      // Update mesh position and rotation
      if (o.mesh) {
        o.mesh.position.copy(o.pos);
        o.mesh.scale.copy(o.baseScale).multiplyScalar(scrollScale);
        if (o.isLemon) {
          o.mesh.rotation.x = o.rot0.x + Math.sin(t * 0.45 + o.ph) * 0.05;
          o.mesh.rotation.y = o.rot0.y + Math.sin(t * 0.35 + o.ph) * 0.08;
          o.mesh.rotation.z = o.rot0.z + Math.cos(t * 0.4 + o.ph) * 0.08;
        } else {
          o.mesh.rotation.x = o.rot0.x + Math.sin(t * 0.5 + o.ph) * 0.2 + o.rot.x * 0.1;
          o.mesh.rotation.y = o.rot0.y + a;
          o.mesh.rotation.z = o.rot0.z + Math.cos(t * 0.5 + o.ph) * 0.2 + o.rot.z * 0.1;
        }
      }
    }
  });

  return (
    <group ref={groupRef}>
      {orbitItems.map((item, i) => (
        <primitive key={`orbit-${i}`} object={item.mesh} />
      ))}
    </group>
  );
}
