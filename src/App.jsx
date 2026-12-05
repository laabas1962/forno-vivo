import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Navbar from './components/ui/Navbar';
import HeroOverlay from './components/ui/HeroOverlay';
import HeroBackground from './components/ui/HeroBackground';
import ScrollingRibbon from './components/ui/ScrollingRibbon';
import MenuSection from './components/ui/MenuSection';
import PizzaBuildSection from './components/ui/PizzaBuildSection';
import PizzaMenuBook from './components/ui/PizzaMenuBook';
import {
  GallerySixSection,
  HoursSection,
  TopasVisitSection,
  DeliveryBannerSection,
  AboutEndSection,
} from './components/ui/TopasShowcaseSections';
import Login from './pages/Login';
import Signup from './pages/Signup';

import {
  CatalogPage,
  LabPage,
} from './components/ui/StorySections';

gsap.registerPlugin(ScrollTrigger);

const HeroScene = lazy(() => import('./components/3d/HeroScene'));

function HomePage({
  cartItems,
  cartCount,
  cartTotal,
  cartOpen,
  setCartOpen,
  cartNotification,
  menuOpen,
  setMenuOpen,
  handleAddToCart,
  updateCartQty,
}) {
  const [heroSceneReady, setHeroSceneReady] = useState(false);
  const heroRef = useRef(null);
  const heroTitleRef = useRef(null);
  const heroCanvasRef = useRef(null);
  const heroOverlayRef = useRef(null);

  useLayoutEffect(() => {
    if (!heroRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.1,
        },
      })
        .to(heroTitleRef.current, {
          yPercent: -38,
          scale: 1.12,
          opacity: 0,
          filter: 'blur(10px)',
          ease: 'power2.in',
        }, 0)
        .to(heroOverlayRef.current, {
          y: -72,
          filter: 'blur(6px)',
          ease: 'power2.in',
        }, 0)
        .to('.crust-hero-top, .crust-side-intro, .crust-scroll, .crust-side-hours', {
          y: -48,
          opacity: 0,
          filter: 'blur(5px)',
          stagger: 0.03,
          ease: 'power2.in',
        }, 0)
        .to(heroCanvasRef.current, {
          yPercent: -8,
          scale: 1.08,
          opacity: 0.12,
          ease: 'power2.in',
        }, 0.12);
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(
        () => setHeroSceneReady(true),
        { timeout: 900 }
      );

      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = window.setTimeout(
      () => setHeroSceneReady(true),
      400
    );

    return () => window.clearTimeout(timerId);
  }, []);

  return (
    <div
      id="top"
      style={{
        background: '#9A1730',
        color: '#F5EDDF',
      }}
    >
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
      />

      {/* ── Pizza Menu Flipbook Modal ── */}
      {menuOpen && (
        <PizzaMenuBook
          onClose={() => setMenuOpen(false)}
          onAddToCart={handleAddToCart}
          onUpdateQty={updateCartQty}
          cartItems={cartItems}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />
      )}

      {/* ── Cart Drawer ── */}
      {cartOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            background: 'rgba(12, 8, 7, 0.72)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Your Order Cart"
        >
          <aside
            style={{
              width: 'min(400px, 92vw)',
              height: '100%',
              background: '#F5F3EB',
              color: '#181818',
              display: 'flex',
              flexDirection: 'column',
              padding: '24px 22px',
              boxSizing: 'border-box',
              boxShadow: '-12px 0 40px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #181818', paddingBottom: '14px' }}>
              <div>
                <h2 style={{ margin: 0, fontFamily: "'Archivo', sans-serif", fontWeight: 900, textTransform: 'uppercase', fontSize: '1.45rem', color: '#8F0E2A' }}>
                  Your Order
                </h2>
                <span style={{ fontSize: '0.82rem', color: '#4A443F', fontWeight: 600 }}>
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} selected
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  border: '2px solid #181818',
                  background: '#FEB914',
                  color: '#181818',
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '48px', color: '#4A443F' }}>
                  <p style={{ marginBottom: '14px', fontSize: '0.95rem' }}>Your table order is currently empty.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      setMenuOpen(true);
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '999px',
                      border: '2px solid #181818',
                      background: '#FEB914',
                      color: '#181818',
                      fontFamily: "'Barlow Condensed', sans-serif",
                      fontWeight: 900,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    Open Menu
                  </button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      paddingBottom: '12px',
                      borderBottom: '1.5px dashed rgba(24,24,24,0.18)',
                    }}
                  >
                    {item.img && (
                      <img
                        src={item.img}
                        alt={item.name}
                        style={{ width: '54px', height: '54px', objectFit: 'cover', borderRadius: '6px', border: '1.5px solid #181818' }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 900, textTransform: 'uppercase', fontSize: '0.92rem' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#8F0E2A', fontWeight: 700 }}>
                        {item.price} DA each
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        style={{ width: '26px', height: '26px', borderRadius: '4px', border: '1.5px solid #181818', background: '#EDEAE0', fontWeight: 900, cursor: 'pointer' }}
                      >
                        −
                      </button>
                      <span style={{ minWidth: '18px', textAlign: 'center', fontWeight: 800 }}>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1)}
                        style={{ width: '26px', height: '26px', borderRadius: '4px', border: '1.5px solid #181818', background: '#FEB914', fontWeight: 900, cursor: 'pointer' }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div style={{ borderTop: '2px solid #181818', paddingTop: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '1.1rem', marginBottom: '14px' }}>
                  <span style={{ fontFamily: "'Archivo', sans-serif", textTransform: 'uppercase' }}>Total</span>
                  <span style={{ color: '#8F0E2A', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1.25rem' }}>{cartTotal} DA</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    alert(`Order placed for ${cartCount} pizza(s) — Total: ${cartTotal} DA!`);
                    setCartItems([]);
                    setCartOpen(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '999px',
                    border: '2px solid #181818',
                    background: '#8F0E2A',
                    color: '#F5F3EB',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 900,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  Confirm Order · {cartTotal} DA
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {cartNotification && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: '80px',
            right: '30px',
            zIndex: 999,
            background: '#FEB914',
            color: '#181818',
            padding: '12px 24px',
            borderRadius: '999px',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontWeight: 900,
            boxShadow: '0 8px 24px rgba(0,0,0,.18)',
          }}
        >
          {cartNotification}
        </div>
      )}

      {/* HERO */}
      <section
        id="hero"
        ref={heroRef}
        style={{
          position: 'relative',
          width: '100%',
          height: '100svh',
          minHeight: '680px',
          overflow: 'hidden',
          isolation: 'isolate',
          background: '#9A1730',
        }}
      >

        {/* Patterned red background */}
        <HeroBackground />

        {/* Giant FORNO VIVO typography behind the pizza */}
        <div
          ref={heroTitleRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            overflow: 'hidden',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <h1
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              margin: 0,
              width: '98vw',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              fontFamily: "'Archivo', sans-serif",
              fontWeight: 900,
              fontStretch: '125%',
              fontSize: 'clamp(5.2rem, 14.5vw, 15.5rem)',
              lineHeight: '.82',
              letterSpacing: '-0.02em',
              color: '#F5EDDF',
              opacity: .96,
              textShadow: '0 20px 60px rgba(45, 4, 12, 0.35)',
              transform: 'translate(-50%, -50%) rotate(-2deg) scaleY(1.38)',
            }}
          >
            FORNO VIVO
          </h1>
        </div>

        {/* Pizza and floating ingredients */}
        <div
          ref={heroCanvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 10,
          }}
        >
          {heroSceneReady && (
            <Suspense fallback={null}>
              <HeroScene />
            </Suspense>
          )}
        </div>

        {/* Left description, right opening hours and scroll */}
        <div
          ref={heroOverlayRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 20,
            pointerEvents: 'none',
          }}
        >
          <HeroOverlay />
        </div>

      </section>

      {/* HOMEPAGE SECTIONS */}
      <ScrollingRibbon />

      <MenuSection />

      <PizzaBuildSection />

      <GallerySixSection />

      <HoursSection />

      <TopasVisitSection />

      <DeliveryBannerSection />

      <AboutEndSection />

    </div>
  );
}

export default function App() {
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartNotification, setCartNotification] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleAddToCart = useCallback((pizza) => {
    setCartItems((prev) => {
      const key = pizza.id || pizza.name;
      const existing = prev.find((item) => (item.id || item.name) === key);
      if (existing) {
        return prev.map((item) =>
          (item.id || item.name) === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: key,
          name: pizza.name,
          price: Number(pizza.price) || 0,
          img: pizza.img,
          qty: 1,
        },
      ];
    });
    setCartNotification(`${pizza.name} added to your cart! 🍕`);

    window.setTimeout(() => {
      setCartNotification(null);
    }, 2800);
  }, []);

  const updateCartQty = useCallback((id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              cartItems={cartItems}
              cartCount={cartCount}
              cartTotal={cartTotal}
              cartOpen={cartOpen}
              setCartOpen={setCartOpen}
              cartNotification={cartNotification}
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
              handleAddToCart={handleAddToCart}
              updateCartQty={updateCartQty}
            />
          }
        />
        <Route path="/menu" element={<CatalogPage onAddToCart={handleAddToCart} />} />
        <Route path="/lab" element={<LabPage onAddToCart={handleAddToCart} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}
