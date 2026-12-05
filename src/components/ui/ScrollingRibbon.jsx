import React from 'react';

/**
 * Animated Scrolling Ticker Ribbons (Bar Tòpas Signature Style).
 * Diagonal ribbons with bold typography that animate continuously and bridge sections.
 */
export default function ScrollingRibbon() {
  const items = [
    '★ 450°C WOOD-FIRED',
    'PIZZA HAPPINESS',
    '★ 48H SLOW RISE',
    'SAN MARZANO TOMATO',
    '★ MADE BY HAND',
    'FRESH MOZZARELLA',
    '★ HOT & CRISPY',
    'GOOD PIZZA. GOOD COMPANY.',
  ];

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      overflow: 'hidden',
      padding: '40px 0',
      zIndex: 25,
      marginTop: '-30px',
      marginBottom: '-30px',
      pointerEvents: 'none',
    }}>

      {/* ── Ribbon 1: Bright Saffron Yellow (Tilted -2.2 deg) ──────── */}
      <div style={{
        width: '120%',
        marginLeft: '-10%',
        background: '#FEB914',
        color: '#181818',
        padding: '34px 0',
        transform: 'rotate(-2.2deg)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
        display: 'flex',
        overflow: 'hidden',
        borderTop: '2px solid #181818',
        borderBottom: '2px solid #181818',
      }}>
        <div className="ribbon-marquee" style={{ gap: '32px', display: 'flex' }}>
          {[...items, ...items, ...items, ...items].map((text, idx) => (
            <span
              key={idx}
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 900,
                fontSize: '3rem',
                letterSpacing: '0.12em',
                lineHeight: '.72',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '16px',
                color: idx % 3 === 0 ? '#181818' : idx % 3 === 1 ? '#B21236' : '#2F64A3',
              }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* ── Ribbon 2: Deep Dark Charcoal / Slate (Tilted +1.6 deg) ─── */}
      <div style={{
        width: '120%',
        marginLeft: '-10%',
        background: '#181818',
        color: '#EDEAE0',
        padding: '5px 0',
        transform: 'rotate(1.6deg)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        display: 'flex',
        overflow: 'hidden',
        marginTop: '-12px',
        borderTop: '2px solid rgba(254,185,20,0.4)',
        borderBottom: '2px solid rgba(254,185,20,0.4)',
      }}>
        <div className="ribbon-marquee-reverse" style={{ gap: '32px', display: 'flex' }}>
          {[...items, ...items, ...items, ...items].map((text, idx) => (
            <span
              key={idx}
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 900,
                fontSize: '0.72rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '16px',
                color: idx % 2 === 0 ? '#FEB914' : '#EDEAE0',
              }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}
