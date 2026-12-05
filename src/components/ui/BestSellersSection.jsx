import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BEST_SELLER_SLOTS = [
  { id: '01' },
  { id: '02' },
  { id: '03' },
  { id: '04' },
  { id: '05' },
  { id: '06' },
];

export default function BestSellersSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1200, getScrollAmount())}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="best-sellers"
      className="s-gallery"
      aria-label="Our Best Sellers"
    >
      <div className="s-gallery-head">
        <span className="s-gallery-kicker">FORNO VIVO · FAVORITES</span>
        <h2 className="s-gallery-title">
          OUR BEST
          <br />
          <em>SELLERS.</em>
        </h2>
      </div>

      <div className="s-gallery-viewport">
        <div ref={trackRef} className="s-gallery-track">
          {BEST_SELLER_SLOTS.map((slot) => (
            <div key={slot.id} className="s-gallery-card" aria-label={`Best seller ${slot.id}`}>
              <span className="s-gallery-card-num">{slot.id}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
