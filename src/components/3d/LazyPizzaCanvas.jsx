import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import MenuPizza from './MenuPizza';

export default function LazyPizzaCanvas({ recipe = 'margherita', scale = 1.25, className = '' }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <Canvas
        camera={{ position: [0, 0, 7.8], fov: 32 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[4, 6, 5]} intensity={2.6} castShadow />
        <directionalLight position={[-4, 3, -3]} intensity={1.4} color="#ffe9d2" />
        <Suspense fallback={null}>
          <MenuPizza recipe={recipe} scale={scale} />
        </Suspense>
      </Canvas>
    </div>
  );
}
