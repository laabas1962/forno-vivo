import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import margheritaImg from '../3d/munupic/Margarita.jpg';
import pepperoniImg from '../3d/munupic/peporoni.jpg';

gsap.registerPlugin(ScrollTrigger);

const LEAD =
  'You come in for “just one slice”, then a second, then a whole pie to share, and suddenly you are still at the table hours later. Known for blistered crust, a few too many ';
const HIGHLIGHT = '“one more”';
const TAIL = ', and nights that rarely finish on time.';

function WordRun({ text, hot = false }) {
  return text.split(/(\s+)/).map((part, index) => {
    if (/^\s+$/.test(part)) return part;
    return (
      <span key={index} className={hot ? 'is-hot' : undefined}>
        {part}
      </span>
    );
  });
}

export default function MenuSection() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const words = section.querySelectorAll('.define-text span');
      const card = section.querySelector('.define-card');
      const signInner = section.querySelector('.define-sign-inner');

      gsap.set(words, { opacity: 0.14 });

      // Stamp card scrubbed tilt + scale entrance (Bar Tòpas Section 3)
      gsap.fromTo(
        card,
        { rotate: -2.2, scale: 0.91 },
        {
          rotate: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top bottom',
            end: 'center center',
            scrub: 0.8,
          },
        }
      );

      // Word-by-word scrubbed reading reveal
      gsap.to(words, {
        opacity: 1,
        stagger: 0.035,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 58%',
          end: 'center 40%',
          scrub: 0.6,
        },
      });

      // Signature wipe-in
      if (signInner) {
        gsap.fromTo(
          signInner,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: signInner,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      // Opposing parallax on the two tilted pizza photos
      gsap.fromTo(
        '.define-photo--a',
        { yPercent: 12 },
        {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        '.define-photo--b',
        { yPercent: -16 },
        {
          yPercent: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="definition"
      className="define-section"
      aria-labelledby="define-title"
    >
      <figure className="define-photo define-photo--a">
        <img
          src={margheritaImg}
          alt="Wood-fired Margherita pizza topped with fresh basil"
        />
      </figure>

      <figure className="define-photo define-photo--b">
        <img
          src={pepperoniImg}
          alt="Crispy pepperoni pizza fresh from the oven"
        />
      </figure>

      <article className="define-card">
        <header className="define-head">
          <h2 id="define-title" className="define-word">
            Forno Vivo
          </h2>
          <p className="define-phon">
            <span>[FOR-NO VI-VO]</span> noun • <em>almost Italian</em>
          </p>
        </header>

        <p className="define-text">
          <WordRun text={LEAD} />
          <mark>
            <WordRun text={HIGHLIGHT} hot />
          </mark>
          <WordRun text={TAIL} />
        </p>

        <p className="define-syn">
          <strong>Synonyms:</strong> <mark>melted trap</mark>, extra-cheese crew, sudden craving
        </p>

        <p className="define-sign" lang="en">
          <span className="define-sign-inner">one more slice</span>
        </p>
      </article>
    </section>
  );
}
