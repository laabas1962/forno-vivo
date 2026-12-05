import React, { memo, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createPizzaTopTexture,
  createPizzaBumpTexture,
  createCrustTexture,
  createPepperoniTexture,
  createMushroomTexture
} from './ProceduralTextures';

const CHILI_FLAKES = [
  [-0.92, 0.18], [-0.64, -0.22], [-0.42, 0.86], [-0.2, -0.62], [0.04, 0.38],
  [0.22, -0.18], [0.38, 0.92], [0.55, -0.58], [0.78, 0.32], [0.96, -0.08],
  [-0.78, 0.66], [-0.52, -0.84], [-0.08, 0.94], [0.12, -0.94], [0.48, 0.12],
  [0.7, -0.82], [-0.96, -0.46], [0.9, 0.7],
];

/**
 * 3D Dynamic Pizza for Section 02 (The Menu Reveal).
 * Morphs toppings based on activeRecipe: 'margherita' | 'diavola' | 'burrata'
 */
function MenuPizza({ recipe = 'margherita', scale = 1.15 }) {
  const groupRef = useRef();

  const { topTexture, bumpTexture, crustTexture, pepTexture, mushTexture } = useMemo(() => {
    return {
      topTexture: createPizzaTopTexture(),
      bumpTexture: createPizzaBumpTexture(),
      crustTexture: createCrustTexture(),
      pepTexture: createPepperoniTexture(),
      mushTexture: createMushroomTexture(),
    };
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    // Gentle showcase floating and continuous slow rotation
    groupRef.current.position.y = Math.sin(t * 0.9) * 0.1;
    groupRef.current.rotation.y = t * 0.25;
    groupRef.current.rotation.x = 0.62 + state.pointer.y * 0.045;
    groupRef.current.rotation.z = Math.sin(t * 0.52) * 0.018 + state.pointer.x * 0.035;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} rotation={[0.62, 0, 0]} scale={scale}>

      {/* ── 0. Artisanal Dark Slate Serving Board (Ardoise) ─────── */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[2.55, 2.58, 0.08, 48]} />
        <meshStandardMaterial color="#ead8bd" roughness={0.82} metalness={0} />
      </mesh>
      {/* Slate beveled rim (lies flat around the circular board) */}
      <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.56, 0.04, 12, 48]} />
        <meshStandardMaterial color="#c8a979" roughness={0.72} />
      </mesh>

      {/* ── 1. Pizza Dough Base (Crispy wood-fired bottom) ───────── */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[2.18, 2.12, 0.16, 64]} />
        <meshStandardMaterial
          color="#DCA06D"
          roughness={0.88}
        />
      </mesh>

      {/* ── 2. Puffy Sourdough Crust Rim (Neapolitan leopard spots) ── */}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[2.0, 0.22, 18, 64]} />
        <meshStandardMaterial
          map={crustTexture}
          roughness={0.85}
        />
      </mesh>

      {/* ── 3. Base Sauce & Melted Mozzarella Layer ──────────────── */}
      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <circleGeometry args={[1.92, 64]} />
        <meshStandardMaterial
          map={topTexture}
          bumpMap={bumpTexture}
          bumpScale={0.035}
          roughness={0.25}
          metalness={0.04}
        />
      </mesh>

      {/* ════════════ RECIPE-SPECIFIC TOPPINGS ════════════ */}

      {/* ── A. MARGHERITA: Extra Fresh Basil & Sicilian Olive Oil ── */}
      {recipe === 'margherita' && (
        <group>
          {/* Multiple Fresh Curved Basil Leaves */}
          {[
            [0, 0.14, 0, 0.2, 1.1],
            [0.65, 0.14, 0.45, 0.8, 0.95],
            [-0.6, 0.14, 0.55, -0.5, 1.0],
            [0.35, 0.14, -0.7, 0.4, 0.9],
            [-0.65, 0.14, -0.45, -0.8, 0.85],
            [0.85, 0.14, -0.2, 0.9, 0.8],
          ].map(([x, y, z, rot, s], i) => (
            <group key={i} position={[x, y, z]} scale={s}>
              <mesh rotation={[-Math.PI / 2 + 0.14, 0, rot]} scale={[1, 0.58, 1]} castShadow>
                <circleGeometry args={[0.26, 16]} />
                <meshStandardMaterial
                  color="#1E7A44"
                  roughness={0.22}
                  side={THREE.DoubleSide}
                  emissive="#0A3319"
                  emissiveIntensity={0.28}
                />
              </mesh>
            </group>
          ))}
          {/* Mozzarella di Bufala Medallions */}
          {[[-0.2, 0.12, 0.3], [0.4, 0.12, 0.1], [-0.3, 0.12, -0.4]].map(([mx, my, mz], mi) => (
            <mesh key={mi} position={[mx, my, mz]} scale={[1, 0.2, 1]} castShadow>
              <sphereGeometry args={[0.3, 16, 16]} />
              <meshStandardMaterial color="#FFFDF5" roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}

      {/* ── B. DIAVOLA: Loaded Calabrian Spicy Salami & Chili Flakes ── */}
      {recipe === 'diavola' && (
        <group>
          {[
            [0.55, 0.12, 0.45, 0.3],
            [-0.45, 0.12, 0.65, -0.5],
            [0.2, 0.12, -0.75, 0.8],
            [-0.75, 0.12, -0.35, 0.2],
            [0.95, 0.12, -0.3, -0.4],
            [-0.15, 0.12, 0.15, 1.1],
            [0.75, 0.12, 0.85, -0.3],
            [-0.95, 0.12, 0.45, 0.4],
            [0.35, 0.12, -0.25, -0.7],
            [-0.45, 0.12, -0.8, 0.1],
            [0, 0.12, 0.7, 0.5],
            [-0.2, 0.12, -0.4, -0.2],
          ].map(([x, y, z, rot], i) => (
            <group key={i} position={[x, y, z]}>
              <mesh castShadow position={[0, 0.015, 0]}>
                <cylinderGeometry args={[0.26, 0.25, 0.03, 24]} />
                <meshStandardMaterial color="#7A0B0B" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, rot]}>
                <circleGeometry args={[0.255, 24]} />
                <meshStandardMaterial map={pepTexture} roughness={0.3} />
              </mesh>
            </group>
          ))}
          {/* Fiery Chili Flakes */}
          {CHILI_FLAKES.map(([x, z], ci) => (
            <mesh
              key={ci}
              position={[x, 0.13, z]}
            >
              <boxGeometry args={[0.04, 0.01, 0.04]} />
              <meshBasicMaterial color="#E61C1C" />
            </mesh>
          ))}
        </group>
      )}

      {/* ── C. BURRATA & TARTUFO: Whole Creamy Burrata Dome + Truffles ── */}
      {recipe === 'burrata' && (
        <group>
          {/* Whole Fresh Burrata in Center */}
          <group position={[0, 0.18, 0]}>
            <mesh castShadow scale={[1.1, 0.85, 1.1]}>
              <sphereGeometry args={[0.55, 32, 32]} />
              <meshStandardMaterial
                color="#FAF8F0"
                roughness={0.18}
                metalness={0.02}
              />
            </mesh>
            {/* Stracciatella Cream Heart Overflow */}
            <mesh position={[0, 0.38, 0]} scale={[1, 0.3, 1]}>
              <sphereGeometry args={[0.28, 16, 16]} />
              <meshStandardMaterial color="#FFFEEA" roughness={0.12} />
            </mesh>
          </group>

          {/* Black Truffle Carpaccio Slices */}
          {[
            [0.75, 0.13, 0.45, 0.4],
            [-0.7, 0.13, 0.55, -0.6],
            [0.55, 0.13, -0.65, 0.8],
            [-0.6, 0.13, -0.55, 0.2],
            [0.9, 0.13, -0.15, -0.3],
            [-0.85, 0.13, 0.1, 0.7],
          ].map(([tx, ty, tz, trot], ti) => (
            <mesh
              key={ti}
              position={[tx, ty, tz]}
              rotation={[-Math.PI / 2, 0, trot]}
              scale={[1, 0.75, 1]}
              castShadow
            >
              <circleGeometry args={[0.22, 16]} />
              <meshStandardMaterial
                color="#141113"
                roughness={0.5}
                metalness={0.1}
              />
            </mesh>
          ))}

          {/* Sliced Champignon Mushrooms */}
          {[[-0.3, 0.13, 0.7], [0.6, 0.13, 0.1], [-0.2, 0.13, -0.7]].map(([mx, my, mz], mi) => (
            <mesh key={mi} position={[mx, my, mz]} scale={0.4} rotation={[0, mi, 0]} castShadow>
              <sphereGeometry args={[0.4, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
              <meshStandardMaterial map={mushTexture} roughness={0.6} />
            </mesh>
          ))}

          {/* Balsamic Glaze Droplets */}
          {[[-0.4, 0.13, 0.2], [0.4, 0.13, -0.3], [0.2, 0.13, 0.6]].map(([bx, by, bz], bi) => (
            <mesh key={bi} position={[bx, by, bz]} scale={[1, 0.25, 1]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshStandardMaterial color="#1C090D" roughness={0.08} />
            </mesh>
          ))}
        </group>
      )}

    </group>
  );
}

export default memo(MenuPizza);
