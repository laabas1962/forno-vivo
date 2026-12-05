import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import FriesCheeseModel from '../3d/FriesCheeseModel';

export default function FriesShowcaseSection() {
  return (
    <section
      id="cheese-fries"
      className="s-fries"
      aria-label="Loaded cheese fries showcase"
    >
      <div className="s-fries-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
          <path
            d="M0,48 L0,24 Q30,0 60,24 T120,24 T180,24 T240,24 T300,24 T360,24 T420,24 T480,24 T540,24 T600,24 T660,24 T720,24 T780,24 T840,24 T900,24 T960,24 T1020,24 T1080,24 T1140,24 T1200,24 T1260,24 T1320,24 T1380,24 T1440,24 L1440,48 Z"
            fill="#EDEAE0"
          />
        </svg>
      </div>

      <div className="s-fries-inner">
        <div className="s-fries-stage">
          <Canvas
            camera={{ position: [0, 0.35, 4.4], fov: 36 }}
            dpr={[1, 1.75]}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={1.2} />
            <directionalLight position={[4, 6, 5]} intensity={2.6} />
            <directionalLight position={[-4, 3, -3]} intensity={1.3} color="#ffe9d2" />
            <pointLight position={[0, 2, 2.5]} intensity={0.85} color="#FEB914" />
            <Suspense fallback={null}>
              <FriesCheeseModel />
            </Suspense>
          </Canvas>
        </div>

        <div className="s-fries-copy">
          <span className="s-fries-kicker">ON THE SIDE · FORNO VIVO</span>
          <h2 className="s-fries-title">
            CRISPY FRIES.
            <br />
            <em>MELTED CHEESE</em>
            <br />
            ON TOP.
          </h2>
          <p className="s-fries-desc">
            Double-fried golden cuts, drenched in warm aged cheddar &amp; fior di latte sauce, finished with fresh chives.
          </p>
        </div>
      </div>
    </section>
  );
}
