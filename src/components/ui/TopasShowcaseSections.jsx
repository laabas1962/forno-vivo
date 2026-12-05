import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Clock, MapPin, Phone } from 'lucide-react';
import './TopasShowcaseSections.css';

import pizzaHeroImg from '../3d/hero-assets/pizza-photo.png';

import mexicanImg from '../3d/munupic/Mexican.jpg';
import pepperoniImg from '../3d/munupic/peporoni.jpg';
import margaritaImg from '../3d/munupic/Margarita.jpg';
import buffaloImg from '../3d/munupic/BuffaloChicken.jpg';
import supremeImg from '../3d/munupic/Supreme.jpg';
import pistoImg from '../3d/munupic/pistochicken.jpg';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_PIZZAS = [
  { num: '01', tag: 'Fiesta Heat', name: 'Mexican Fiesta', img: mexicanImg, low: false },
  { num: '02', tag: 'Wood-Fired', name: 'Pepperoni Classico', img: pepperoniImg, low: true },
  { num: '03', tag: 'Napoli Soul', name: 'Margherita Verace', img: margaritaImg, low: false },
  { num: '04', tag: 'Smoky Kick', name: 'Buffalo Chicken', img: buffaloImg, low: true },
  { num: '05', tag: 'Loaded', name: 'Forno Supreme', img: supremeImg, low: false },
  { num: '06', tag: 'Herb Fresh', name: 'Pesto Chicken', img: pistoImg, low: true },
];

export function GallerySixSection() {
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const giantRef = useRef(null);

  useLayoutEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          anticipatePin: 1,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      tl.to(track, { x: () => -dist(), ease: 'none' }, 0);
      if (giantRef.current) {
        tl.to(giantRef.current, { xPercent: -42, ease: 'none' }, 0);
      }

      const cards = track.querySelectorAll('[data-topas-card]');
      cards.forEach((card) => {
        const img = card.querySelector('[data-topas-card-img]');
        gsap.fromTo(
          card,
          { rotate: 6, scale: 0.86 },
          {
            rotate: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: tl,
              start: 'left right',
              end: 'center center',
              scrub: true,
            },
          }
        );

        if (img) {
          gsap.fromTo(
            img,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: tl,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }
      });
    }, pinRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="topas-gallery edge-wave" id="photos" aria-label="Menu pizza showcase">
      <div className="topas-gallery__pin" ref={pinRef}>
        <p className="topas-gallery__giant" aria-hidden="true" ref={giantRef}>
          Mucho delicious
        </p>

        <header className="topas-gallery__head">
          <p className="topas-gallery__kicker">Forno Vivo Wood-Fired Kitchen</p>
          <h2 className="topas-gallery__title">
            Mucho
            <br />
            delicious.
          </h2>
        </header>

        <div className="topas-gallery__track" ref={trackRef}>
          {GALLERY_PIZZAS.map((item) => (
            <figure
              key={item.num}
              className={`topas-card ${item.low ? 'topas-card--low' : ''}`}
              data-topas-card
            >
              <div className="topas-card__media">
                <img
                  src={item.img}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  data-topas-card-img
                />
              </div>
              <figcaption className="topas-card__title">
                <span>{item.tag}</span>
                {item.name}
              </figcaption>
              <span className="topas-card__num" aria-hidden="true">
                {item.num}
              </span>
            </figure>
          ))}

          <div className="topas-card topas-card--end">
            <p>¡Ven a probar!</p>
            <span>Come taste the heat.</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DeliveryBannerSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('WELCOME20').catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="delivery-banner-wrap edge-wave" aria-label="Fast delivery promotion">
      <div className="delivery-banner">
        <div className="delivery-banner__left">
          <div className="delivery-banner__clock" aria-hidden="true">
            <Clock size={34} color="#8F0E2A" strokeWidth={2.6} />
          </div>
          <div className="delivery-banner__headline">
            <small>Hungry?</small>
            <h3>We Deliver Fast!</h3>
          </div>
        </div>

        <div className="delivery-banner__offer">
          <div className="delivery-banner__pct">
            <span>GET</span>
            <strong>20%</strong>
            <span>OFF</span>
          </div>
          <div className="delivery-banner__code-col">
            <span className="delivery-banner__code-label">On Your First Order</span>
            <button
              type="button"
              className="delivery-banner__code-btn"
              onClick={handleCopy}
            >
              {copied ? 'COPIED ✓' : 'WELCOME20'}
            </button>
          </div>
        </div>

        <div className="delivery-banner__rider" aria-hidden="true">
          <svg width="132" height="84" viewBox="0 0 132 84" fill="none">
            <circle cx="28" cy="64" r="14" fill="#181818" />
            <circle cx="28" cy="64" r="6" fill="#FEB914" />
            <circle cx="102" cy="64" r="14" fill="#181818" />
            <circle cx="102" cy="64" r="6" fill="#FEB914" />
            <path
              d="M22 56C22 44 36 42 52 46L68 46L78 26L94 26L86 48L108 52C112 53 114 58 110 62H36C28 62 22 60 22 56Z"
              fill="#8F0E2A"
              stroke="#181818"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect
              x="16"
              y="26"
              width="32"
              height="20"
              rx="4"
              fill="#181818"
            />
            <text
              x="32"
              y="39"
              textAnchor="middle"
              fill="#FEB914"
              fontSize="7"
              fontWeight="900"
              fontFamily="Arial, sans-serif"
            >
              FORNO
            </text>
            <circle cx="72" cy="17" r="8" fill="#181818" />
            <path
              d="M64 25C64 25 74 25 78 34L66 44L56 36Z"
              fill="#181818"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}

export function HoursSection() {
  const day = new Date().getDay();
  const isFriday = day === 5;

  return (
    <section className="topas-hours edge-wave" id="hours" aria-label="Opening hours">
      <div className="topas-hours__disc" aria-hidden="true" />
      <div className="topas-hours__pizza-wrap" aria-label="Wood-fired artisan pizza">
        <img
          src={pizzaHeroImg}
          alt="Wood-fired artisan pizza"
          className="topas-hours__pizza-img"
        />
      </div>

      <header className="topas-hours__head">
        <p className="topas-hours__kicker">The oven is hot</p>
        <h2 className="topas-hours__title">Hours</h2>
      </header>

      <dl className="topas-hours__list">
        <div className={`topas-hours__row ${isFriday ? 'is-today' : ''}`}>
          <dt className="topas-hours__days">Friday</dt>
          <dd className="topas-hours__time">
            <span>14:00</span>
            <i aria-hidden="true">→</i>
            <span>01:00</span>
          </dd>
          {isFriday && <span className="topas-hours__today">Today!</span>}
        </div>

        <div className={`topas-hours__row ${!isFriday ? 'is-today' : ''}`}>
          <dt className="topas-hours__days">Sat – Thu</dt>
          <dd className="topas-hours__time">
            <span>10:30</span>
            <i aria-hidden="true">→</i>
            <span>00:00</span>
          </dd>
          {!isFriday && <span className="topas-hours__today">Today!</span>}
        </div>
      </dl>

      <p className="topas-hours__sign">El gusto por lo bueno · Fresh daily</p>
    </section>
  );
}

export function TopasVisitSection() {
  return (
    <section className="topas-visit edge-wave" id="visit-section" aria-label="Where to find us">
      <div className="topas-visit__marquee" aria-hidden="true">
        <div className="topas-visit__marquee-track">
          <span>
            Ain Naadja · Algiers · <em>¡Aquí!</em> ·{' '}
          </span>
          <span>
            Ain Naadja · Algiers · <em>¡Aquí!</em> ·{' '}
          </span>
        </div>
      </div>

      <div className="topas-visit__grid">
        <div className="topas-visit__col">
          <header>
            <p className="topas-visit__k">Where to find us</p>
            <h2 className="topas-visit__title">
              Forno
              <br />
              Vivo
            </h2>
          </header>

          <address className="topas-visit__address">
            <MapPin size={34} className="topas-visit__pin-icon" />
            <span>Rue Mohamed Boudiaf</span>
            <span>Ain Naadja, 16063 Algiers</span>
          </address>

          <div className="topas-visit__actions">
            <a
              className="topas-visit__btn topas-visit__btn--creme"
              href="https://www.google.com/maps/search/?api=1&query=Ain+Naadja+Algiers+Algeria"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={16} />
              <span>Directions</span>
            </a>
            <a
              className="topas-visit__btn topas-visit__btn--line"
              href="tel:+21321554890"
            >
              <Phone size={16} />
              <span>+213 21 55 48 90</span>
            </a>
          </div>

          <ul className="topas-visit__pictos">
            <li>
              <span className="topas-visit__bubble" aria-hidden="true">🔥</span>
              <span>Wood-Fired</span>
            </li>
            <li>
              <span className="topas-visit__bubble" aria-hidden="true">🍕</span>
              <span>Fresh Masa</span>
            </li>
            <li>
              <span className="topas-visit__bubble" aria-hidden="true">🌶️</span>
              <span>Fiesta Spice</span>
            </li>
            <li>
              <span className="topas-visit__bubble" aria-hidden="true">🛵</span>
              <span>Fast Delivery</span>
            </li>
          </ul>
        </div>

        <figure className="topas-vmap" aria-label="Map of Forno Vivo in Ain Naadja, Algiers">
          <div className="topas-vmap__frame">
            <iframe
              title="Forno Vivo Ain Naadja Algiers Map"
              src="https://maps.google.com/maps?q=Ain%20Naadja,%20Algiers,%20Algeria&t=&z=14&ie=UTF8&iwloc=&output=embed"
              style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            <span className="topas-vmap__aqui" style={{ position: 'absolute', left: '18px', bottom: '18px', zIndex: 3, marginTop: 0 }}>
              ¡Aquí! · Forno Vivo
              <small>Ain Naadja, Algiers</small>
            </span>
          </div>
          <figcaption className="topas-vmap__credit">
            Ain Naadja · Algiers, Algeria
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function AboutEndSection() {
  const letters = '¡VAAAAMOS!'.split('');

  return (
    <section className="topas-end edge-wave" id="about-us" aria-label="About Forno Vivo">
      <div className="topas-end__top">
        <div className="topas-end__about-card" style={{ maxWidth: '620px' }}>
          <span className="topas-end__kicker">About Us · Forno Vivo</span>
          <h2 className="topas-end__title">Wood-Fired Craft. Mexican Fiesta Soul.</h2>
          <p className="topas-end__copy">
            Born from the warmth of a live stone oven and bold street-food flavors, Forno Vivo brings friends together around bubbling crust, slow-simmered sauces, and vibrant spice. Order online, build your own pie, or pull up a chair with your amigos.
          </p>
          <Link to="/menu" className="topas-end__cta">
            Explore Full Menu <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <p className="topas-end__trad">
        Good Pizza · Good Company · Baked Fresh To Order
      </p>

      <div className="topas-end__big" aria-hidden="true">
        {letters.map((char, idx) => (
          <span key={idx} className="topas-end__char">
            {char}
          </span>
        ))}
      </div>

      <footer className="topas-end__meta">
        <a className="topas-end__logo" href="#top">
          FORNO VIVO
        </a>
        <nav className="topas-end__links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/menu">Menu</Link>
          <Link to="/lab">Pizza Lab</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/signup">Create Account</Link>
        </nav>
        <span className="topas-end__copy-foot">
          © 2026 Forno Vivo. Good pizza, good company.
        </span>
      </footer>
    </section>
  );
}
