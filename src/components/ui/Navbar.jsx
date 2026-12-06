import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ShoppingBag, BookOpen, LogOut, Receipt } from 'lucide-react';
import { AUTH_EVENT, fetchMe, getCurrentUser, logoutUser } from '../../services/authService';

export default function Navbar({ cartCount = 0, onOpenCart, onOpenMenu, onOpenOrders }) {
  const [user, setUser] = useState(() => getCurrentUser());
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const syncUser = () => {
      const current = getCurrentUser();
      setUser(current);
      if (!current) setAccountOpen(false);
    };

    fetchMe().then((me) => {
      if (me) setUser(me);
      else syncUser();
    });

    window.addEventListener(AUTH_EVENT, syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener(AUTH_EVENT, syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [accountOpen]);
  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      zIndex: 50,
      padding: '20px 48px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      pointerEvents: 'none',
    }}>

      {/* ── Brand Logo ───────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', pointerEvents: 'auto' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          background: '#FEB914',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
        }}>
          <Flame size={22} color="#B21236" fill="#B21236" />
        </div>
        <span style={{
          fontFamily: "'Archivo', sans-serif",
          fontWeight: 900,
          fontSize: '1.6rem',
          letterSpacing: '-0.03em',
          textTransform: 'uppercase',
          color: '#EDEAE0',
          textShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          FORNO VIVO
        </span>
      </div>

      {/* ── Right-side buttons ───────────────────────────────────── */}
      <div style={{ pointerEvents: 'auto', display: 'flex', gap: '10px', alignItems: 'center' }}>

        {/* Menu book button */}
        <button
          onClick={onOpenMenu}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 20px',
            borderRadius: '9999px',
            background: 'rgba(253,250,244,0.15)',
            backdropFilter: 'blur(8px)',
            color: '#EDEAE0',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontWeight: 900,
            fontSize: '0.84rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            border: '1.5px solid rgba(253,250,244,0.35)',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            transition: 'transform 0.15s, background 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.background = 'rgba(253,250,244,0.25)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.background = 'rgba(253,250,244,0.15)';
          }}
        >
          <BookOpen size={17} color="#EDEAE0" />
          <span>MENU</span>
        </button>

        {/* Cart Button (Vibrant Yellow Pill) */}
        <button
          onClick={onOpenCart}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 20px',
            borderRadius: '9999px',
            background: '#FEB914',
            color: '#181818',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontWeight: 900,
            fontSize: '0.84rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
            transition: 'transform 0.15s, background 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.background = '#FFC83B';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.background = '#FEB914';
          }}
        >
          <ShoppingBag size={17} color="#181818" />
          <span>CART</span>
          <span style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: '#181818',
            color: '#FEB914',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.72rem',
            fontWeight: 900,
          }}>
            {cartCount}
          </span>
        </button>

        {/* Customer Emoji Login / Account Button */}
        {user ? (
          <div ref={accountRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-expanded={accountOpen}
              aria-label="My account"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '9999px',
                background: 'rgba(253,250,244,0.18)',
                backdropFilter: 'blur(8px)',
                color: '#EDEAE0',
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 900,
                fontSize: '0.84rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                border: '1.5px solid rgba(254,185,20,0.65)',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                transition: 'transform 0.15s, background 0.15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.background = 'rgba(253,250,244,0.28)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.background = 'rgba(253,250,244,0.18)';
              }}
            >
              <span aria-hidden="true" style={{ fontSize: '1.05rem', lineHeight: 1 }}>👤</span>
              <span>{user.full_name || 'Account'}</span>
            </button>

            {accountOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  minWidth: '230px',
                  padding: '14px 16px',
                  borderRadius: '14px',
                  background: '#1E1618',
                  border: '1.5px solid rgba(254,185,20,0.45)',
                  boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
                  color: '#EDEAE0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  zIndex: 60,
                }}
              >
                <div style={{ borderBottom: '1px solid rgba(237,234,224,0.14)', paddingBottom: '10px' }}>
                  <div style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: '1rem',
                    letterSpacing: '0.04em',
                    color: '#FEB914',
                    textTransform: 'uppercase',
                  }}>
                    {user.full_name || 'Forno Vivo Member'}
                  </div>
                  <div style={{
                    fontSize: '0.82rem',
                    color: 'rgba(237,234,224,0.75)',
                    marginTop: '2px',
                    wordBreak: 'break-all',
                  }}>
                    {user.email}
                  </div>
                </div>

                {onOpenOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onOpenOrders();
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      background: 'rgba(254,185,20,0.16)',
                      color: '#FEB914',
                      border: '1px solid rgba(254,185,20,0.45)',
                      cursor: 'pointer',
                      fontFamily: "'Barlow Condensed', sans-serif",
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                    }}
                  >
                    <Receipt size={15} />
                    <span>My Orders</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    logoutUser();
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    background: '#B21236',
                    color: '#EDEAE0',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            title="Sign in to your account"
            aria-label="Customer login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 16px',
              borderRadius: '9999px',
              background: 'rgba(253,250,244,0.15)',
              backdropFilter: 'blur(8px)',
              color: '#EDEAE0',
              textDecoration: 'none',
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 900,
              fontSize: '0.84rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              border: '1.5px solid rgba(253,250,244,0.35)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
              transition: 'transform 0.15s, background 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.background = 'rgba(253,250,244,0.25)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.background = 'rgba(253,250,244,0.15)';
            }}
          >
            <span aria-hidden="true" style={{ fontSize: '1.05rem', lineHeight: 1 }}>👤</span>
            <span>SIGN IN</span>
          </Link>
        )}
      </div>

    </header>
  );
}
