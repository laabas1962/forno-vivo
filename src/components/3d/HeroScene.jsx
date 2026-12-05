import React, { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import PizzaModel from "./PizzaModel";
import FloatingIngredients from "./FloatingIngredients";

function StudioEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#f4e7d6");
    const panel = (color, x, y, z, w, h) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color })
      );
      mesh.position.set(x, y, z);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    };
    panel("#fffaf3", -1.6, 2.4, 2.4, 3.4, 2.2);
    panel("#ffe7c4", 2.4, 0.6, 1.6, 2.2, 1.8);
    panel("#fff", 0.2, 3.2, 0.2, 2.6, 1.1);
    panel("#e7c7a4", 0, -2.4, 1.2, 4, 1.4);
    const tex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = 0.72;
    pmrem.dispose();
    return () => {
      if (scene.environment === tex) scene.environment = null;
      tex.dispose();
    };
  }, [gl, scene]);
  return null;
}

function SceneContents({ compact }) {
  return (
    <>
      <StudioEnv />
      <ambientLight intensity={0.42} />
      <hemisphereLight
        intensity={0.55}
        color="#FFF2CE"
        groundColor="#7A3428"
      />
      <directionalLight
        position={[-2.4, 6.4, 5.2]}
        intensity={2.15}
        color="#fff6e8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-far={16}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <pointLight position={[3.2, -1.4, 3.4]} intensity={0.55} color="#ffb66b" />
      <pointLight position={[-3.2, 1.6, 2.2]} intensity={0.35} color="#fff5dc" />

      <PizzaModel compact={compact} />
      <FloatingIngredients />

      <mesh position={[0, 0, -0.65]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.22} />
      </mesh>
    </>
  );
}

export default function HeroScene() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const update = () => setCompact(window.innerWidth < 700);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <Canvas
        shadows
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 7.8], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Suspense fallback={null}>
          <SceneContents compact={compact} />
        </Suspense>
      </Canvas>
    </div>
  );
}
