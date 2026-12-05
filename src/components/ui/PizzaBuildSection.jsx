import React, { Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PizzaAssemblyModel from '../3d/PizzaAssemblyModel';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { num: '01', label: 'THE DOUGH', sub: '48h slow rise.' },
  { num: '02', label: 'THE TOMATO', sub: 'San Marzano.' },
  { num: '03', label: 'MOZZARELLA', sub: 'Fior di latte.' },
  { num: '04', label: 'THE TOPPINGS', sub: 'Pepperoni & basil.' },
  { num: '05', label: '¡BUON APPETITO!', sub: 'Sliced. Hot. Hamoud.' },
];

export default function PizzaBuildSection() {
  const sectionRef = useRef(null);
  const progressRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [inBowlPhase, setInBowlPhase] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      progressRef.current = 1;
      setActiveStep(4);
      setProgressPct(100);
      setInBowlPhase(true);
      return undefined;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=4400',
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setProgressPct(Math.round(p * 100));
          const pizzaProgress = Math.min(1, p / 0.62);
          const stepIndex = Math.min(4, Math.floor(pizzaProgress * 5));
          setActiveStep((prev) => (prev !== stepIndex ? stepIndex : prev));
          setInBowlPhase((prev) => (prev !== (p >= 0.64) ? p >= 0.64 : prev));
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="pizza-build"
      className="s-build"
      aria-label="Pizza assembly animation"
    >
      {/* Scalloped / wavy top edge (Bar Tòpas style) */}
      <div className="s-build-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
          <path
            d="M0,48 L0,24 Q30,0 60,24 T120,24 T180,24 T240,24 T300,24 T360,24 T420,24 T480,24 T540,24 T600,24 T660,24 T720,24 T780,24 T840,24 T900,24 T960,24 T1020,24 T1080,24 T1140,24 T1200,24 T1260,24 T1320,24 T1380,24 T1440,24 L1440,48 Z"
            fill="#2C9FA2"
          />
        </svg>
      </div>

      {/* Top row: Left stacked headline + Right arched Cheese Fries title (appears in bowl phase) */}
      <div className="s-build-top-row">
        <header className="s-build-top">
          <span className="s-build-top-tag">PIZZAS · FORNO VIVO</span>
          <h2 className="s-build-top-head">
            ONE BITE
            <br />
            AND YOU
            <br />
            KNOW WHY.
          </h2>
        </header>

        <div className={`s-build-cazuela ${inBowlPhase ? 'is-visible' : ''}`}>
          <span className="s-build-cazuela-tag">SAME RECIPE, DIFFERENT MOOD</span>
          <svg
            className="s-build-cazuela-arc"
            viewBox="0 0 420 110"
            aria-label="Cheese Fries"
          >
            <defs>
              <path id="fries-arc-path" d="M 18,96 Q 210,36 402,96" />
            </defs>
            <text>
              <textPath href="#fries-arc-path" startOffset="50%" textAnchor="middle">
                CHEESE FRIES
              </textPath>
            </text>
          </svg>
          <p className="s-build-cazuela-sub">
            Over crispy golden cuts,
            <br />
            served hot in its black bowl.
          </p>
        </div>
      </div>

      {/* Full-bleed 3D stage + Bar Tòpas stacked 5-step pizza list at bottom-left */}
      <div className="s-build-inner">
        <ol className={`s-build-list ${inBowlPhase ? 'is-hidden' : ''}`}>
          {STEPS.map((step, idx) => {
            const isActive = idx === activeStep;
            const isPast = idx < activeStep;
            return (
              <li
                key={step.num}
                className={`s-build-item ${isActive ? 'is-active' : ''} ${isPast ? 'is-past' : ''}`}
              >
                <span className="s-build-num">{step.num}</span>
                <div className="s-build-item-text">
                  <span className="s-build-item-title">{step.label}</span>
                  {isActive && (
                    <span className="s-build-item-sub">{step.sub}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="s-build-stage">
          <Canvas
            camera={{ position: [0, 0, 5.1], fov: 37 }}
            dpr={[1, 1.75]}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={1.15} />
            <directionalLight position={[4, 6, 5]} intensity={2.7} />
            <directionalLight position={[-4, 2, -3]} intensity={1.35} color="#ffe9d2" />
            <pointLight position={[0, -2, 3]} intensity={0.9} color="#FEB914" />
            <Suspense fallback={null}>
              <PizzaAssemblyModel progressRef={progressRef} />
            </Suspense>
          </Canvas>
        </div>
      </div>

      {/* Full-width bottom progress indicator bar */}
      <div className="s-build-bottom" aria-label="Assembly progress">
        <div className="s-build-bottom-track">
          <div
            className="s-build-bottom-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
