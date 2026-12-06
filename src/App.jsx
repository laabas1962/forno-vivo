import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AUTH_EVENT, getAuthToken } from './services/authService';
import {
  addToBackendCart,
  fetchCart,
  fetchOrders,
  fetchProducts,
  placeOrder,
  removeFromBackendCart,
} from './services/apiService';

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
  productsMap,
  handleAddToCart,
  updateCartQty,
  handleCheckout,
  checkoutLoading,
  checkoutError,
  ordersOpen,
  setOrdersOpen,
  orders,
  ordersLoading,
  ordersError,
  openOrders,
}) {
  const navigate = useNavigate();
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
        onOpenOrders={openOrders}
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
          productsMap={productsMap}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '1.1rem', marginBottom: '10px' }}>
                  <span style={{ fontFamily: "'Archivo', sans-serif", textTransform: 'uppercase' }}>Total</span>
                  <span style={{ color: '#8F0E2A', fontFamily: "'Barlow Condensed', sans-serif", fontSize: '1.25rem' }}>{cartTotal} DA</span>
                </div>
                {checkoutError && (
                  <p style={{ margin: '0 0 10px', color: '#B21236', fontSize: '0.85rem', fontWeight: 700 }}>
                    {checkoutError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={checkoutLoading}
                  onClick={async () => {
                    const res = await handleCheckout();
                    if (res?.requiresAuth) {
                      setCartOpen(false);
                      navigate('/login');
                    }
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
                    cursor: checkoutLoading ? 'wait' : 'pointer',
                    opacity: checkoutLoading ? 0.7 : 1,
                  }}
                >
                  {checkoutLoading ? 'Placing Order...' : `Confirm Order · ${cartTotal} DA`}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ── Order History Drawer ── */}
      {ordersOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setOrdersOpen(false);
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
          aria-label="Order History"
        >
          <aside
            style={{
              width: 'min(420px, 92vw)',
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
              <h2 style={{ margin: 0, fontFamily: "'Archivo', sans-serif", fontWeight: 900, textTransform: 'uppercase', fontSize: '1.45rem', color: '#8F0E2A' }}>
                My Orders
              </h2>
              <button
                type="button"
                onClick={() => setOrdersOpen(false)}
                aria-label="Close orders"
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

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {ordersLoading ? (
                <p style={{ color: '#4A443F', fontWeight: 600 }}>Loading your orders...</p>
              ) : ordersError ? (
                <p style={{ color: '#B21236', fontWeight: 700 }}>{ordersError}</p>
              ) : orders.length === 0 ? (
                <p style={{ color: '#4A443F', textAlign: 'center', marginTop: '48px' }}>
                  You haven&apos;t placed any orders yet.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.order_id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #181818',
                      background: '#FFFDF7',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontFamily: "'Archivo', sans-serif", fontWeight: 900, fontSize: '0.95rem', color: '#8F0E2A' }}>
                        Order #{order.order_id}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', padding: '2px 8px', borderRadius: '999px', background: '#FEB914' }}>
                        {order.status || 'Confirmed'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#4A443F', marginBottom: '8px' }}>
                      {order.order_date ? new Date(order.order_date).toLocaleString() : ''}
                    </div>
                    <ul style={{ margin: '0 0 8px', paddingLeft: '18px', fontSize: '0.85rem' }}>
                      {(order.items || []).map((it, idx) => (
                        <li key={idx}>
                          {it.quantity}× {it.name} ({it.unit_price} DA)
                        </li>
                      ))}
                    </ul>
                    <div style={{ fontWeight: 900, textAlign: 'right', color: '#181818' }}>
                      Total: {order.total_amount} DA
                    </div>
                  </div>
                ))
              )}
            </div>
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
  const [productsMap, setProductsMap] = useState({});
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const idempotencyKeyRef = useRef(null);

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const showToast = useCallback((msg) => {
    setCartNotification(msg);
    window.setTimeout(() => {
      setCartNotification(null);
    }, 3000);
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const list = await fetchProducts();
      const map = {};
      (list || []).forEach((p) => {
        if (p?.name) map[p.name.toLowerCase()] = p;
      });
      setProductsMap(map);
    } catch {
      // Keep static fallback menu if backend is offline
    }
  }, []);

  const syncCartFromBackend = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const data = await fetchCart();
      if (Array.isArray(data?.items)) {
        setCartItems(
          data.items.map((row) => ({
            id: row.name ? row.name.toLowerCase() : String(row.pizza_id),
            pizzaId: row.pizza_id,
            name: row.name,
            price: Number(row.price) || 0,
            qty: Number(row.quantity) || 1,
          }))
        );
      }
    } catch {
      // Ignore if backend cart endpoint is unavailable
    }
  }, []);

  useEffect(() => {
    loadProducts();
    syncCartFromBackend();

    const onAuth = () => {
      if (getAuthToken()) {
        syncCartFromBackend();
      } else {
        setCartItems([]);
        setOrders([]);
      }
    };
    window.addEventListener(AUTH_EVENT, onAuth);
    return () => window.removeEventListener(AUTH_EVENT, onAuth);
  }, [loadProducts, syncCartFromBackend]);

  const handleAddToCart = useCallback((pizza) => {
    setCheckoutError('');
    idempotencyKeyRef.current = null;
    const live = pizza.name ? productsMap[pizza.name.toLowerCase()] : null;
    const pizzaId = pizza.pizzaId || live?.id || null;

    setCartItems((prev) => {
      const key = pizza.id || pizza.name;
      const existing = prev.find((item) => (item.id || item.name) === key);
      if (existing) {
        return prev.map((item) =>
          (item.id || item.name) === key ? { ...item, pizzaId: pizzaId || item.pizzaId, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: key,
          pizzaId,
          name: pizza.name,
          price: Number(live?.price ?? pizza.price) || 0,
          img: pizza.img,
          qty: 1,
        },
      ];
    });

    if (getAuthToken() && pizzaId) {
      addToBackendCart(pizzaId, 1).catch(() => {});
    }

    showToast(`${pizza.name} added to your cart! 🍕`);
  }, [productsMap, showToast]);

  const updateCartQty = useCallback((id, delta) => {
    setCheckoutError('');
    idempotencyKeyRef.current = null;

    setCartItems((prev) => {
      const target = prev.find((item) => item.id === id);
      const next = prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0);

      if (getAuthToken() && target?.pizzaId) {
        const newQty = target.qty + delta;
        if (delta > 0) {
          addToBackendCart(target.pizzaId, delta).catch(() => {});
        } else if (newQty <= 0) {
          removeFromBackendCart(target.pizzaId).catch(() => {});
        } else {
          removeFromBackendCart(target.pizzaId)
            .then(() => addToBackendCart(target.pizzaId, newQty))
            .catch(() => {});
        }
      }

      return next;
    });
  }, []);

  const handleCheckout = useCallback(async () => {
    if (!getAuthToken()) {
      return { requiresAuth: true };
    }

    setCheckoutError('');
    setCheckoutLoading(true);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }
      const res = await placeOrder(idempotencyKeyRef.current);
      idempotencyKeyRef.current = null;
      setCartItems([]);
      setCartOpen(false);
      loadProducts();
      showToast(
        res?.duplicate
          ? `Order #${res.order?.order_id} already confirmed!`
          : `Order #${res.order?.order_id} placed! Total: ${res.order?.total_amount} DA 🍕`
      );
      return res;
    } catch (err) {
      setCheckoutError(err.message || 'Could not place order.');
      return null;
    } finally {
      setCheckoutLoading(false);
    }
  }, [loadProducts, showToast]);

  const openOrders = useCallback(async () => {
    setOrdersOpen(true);
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const list = await fetchOrders();
      setOrders(Array.isArray(list) ? list : []);
    } catch (err) {
      setOrdersError(err.message || 'Could not load orders.');
    } finally {
      setOrdersLoading(false);
    }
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
              productsMap={productsMap}
              handleAddToCart={handleAddToCart}
              updateCartQty={updateCartQty}
              handleCheckout={handleCheckout}
              checkoutLoading={checkoutLoading}
              checkoutError={checkoutError}
              ordersOpen={ordersOpen}
              setOrdersOpen={setOrdersOpen}
              orders={orders}
              ordersLoading={ordersLoading}
              ordersError={ordersError}
              openOrders={openOrders}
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
