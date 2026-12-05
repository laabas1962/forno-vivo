
import * as THREE from 'three';
import * as T from './topas_textures';

const C = (h) => new THREE.Color(h);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);

export function createFoodMaterials() {
  const chorizoT = T.chorizo();

  return {
    cheese: phys({
      color: C('#EFCB72'),
      roughness: 0.36,
      clearcoat: 0.38,
      clearcoatRoughness: 0.24,
      sheen: 0.16,
      sheenColor: C('#FFF2B5'),
      emissive: C('#4A3206'),
      emissiveIntensity: 0.05,
    }),

    cheeseHole: phys({
      color: C('#A87025'),
      roughness: 0.52,
      clearcoat: 0.12,
    }),

    // Natural food surfaces: restrained reflections, not plastic gloss
    glossy: phys({
      vertexColors: true,
      roughness: 0.42,
      clearcoat: 0.18,
      clearcoatRoughness: 0.3,
    }),

    // Red onion: slightly translucent-looking surface response
    onion: phys({
      vertexColors: true,
      roughness: 0.38,
      clearcoat: 0.22,
      clearcoatRoughness: 0.3,
      sheen: 0.18,
      sheenColor: C('#F5DDE4'),
      side: THREE.DoubleSide,
    }),

    // Basil: soft, natural leaf surface
    veg: phys({
      vertexColors: true,
      roughness: 0.5,
      clearcoat: 0.12,
      clearcoatRoughness: 0.4,
      side: THREE.DoubleSide,
    }),

    // Pimento: moist but not mirror-like
    pimento: phys({
      color: C('#B82A1B'),
      roughness: 0.4,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
    }),

    // Pepperoni / chorizo cut surface
    chorizoCut: phys({
      map: chorizoT.map,
      bumpMap: chorizoT.bump,
      bumpScale: 0.07,
      roughness: 0.48,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
    }),

    // Dark outer casing
    chorizoSkin: phys({
      color: C('#71301D'),
      roughness: 0.58,
      clearcoat: 0.08,
      clearcoatRoughness: 0.4,
    }),

    // Cut lemon: juicy pulp, spongy pith, oily rind. Vertex colors carry the detail.
    lemonFlesh: phys({
      vertexColors: true,
      roughness: 0.4,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
      sheen: 0.42,
      sheenColor: C('#FFF6C4'),
      emissive: C('#8A6A10'),
      emissiveIntensity: 0.035,
    }),

    lemonPith: phys({
      vertexColors: true,
      roughness: 0.86,
      clearcoat: 0.02,
      sheen: 0.08,
      sheenColor: C('#F7F1E4'),
    }),

    lemonRind: phys({
      vertexColors: true,
      roughness: 0.58,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      sheen: 0.18,
      sheenColor: C('#FFE9A0'),
    }),

    lemonSeed: phys({
      color: C('#F4EDD4'),
      roughness: 0.42,
      clearcoat: 0.22,
      clearcoatRoughness: 0.3,
    }),
  };
}
