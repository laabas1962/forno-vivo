import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

export default function HeroOverlay() {
  return (
    <div className="crust-hero-overlay">

      {/* Small top editorial labels */}
      <div className="crust-hero-top">

        <span className="crust-hero-top-label">
          ★ PIZZA MADE WITH LOVE ★
        </span>

        <span className="crust-hero-top-pill">
          GOOD PIZZA. GOOD COMPANY.
        </span>

      </div>

      {/* Left and right side information */}
      <div className="crust-hero-bottom">

        {/* LEFT SIDE */}
        <div className="crust-side-intro">
          <span>DISCOVER FORNO VIVO.</span>
          <span>GOOD PIZZA.</span>
          <span>GREAT COMPANY.</span>
          <span className="crust-side-small">
            YOUR NEXT FAVOURITE IS HERE.
          </span>
        </div>

        {/* CENTRE SCROLL */}
        <div className="crust-scroll">
          <span>SCROLL</span>

          <span className="crust-scroll-line" />

          <ArrowDown size={17} />
        </div>

        {/* RIGHT SIDE: OPENING HOURS */}
        <a
          href="#visit-section"
          className="crust-side-hours"
        >
          <span className="crust-hours-kicker">
            COME AND VISIT US
          </span>

          <strong>
            OPENING
            <br />
            HOURS
          </strong>

          <span className="crust-hours-link">
            CHECK OUR SCHEDULE
            <ArrowRight size={17} />
          </span>
        </a>

      </div>

      <style>{`

        .crust-hero-overlay {
          position: relative;
          width: 100%;
          height: 100%;
          padding: 112px 28px 32px;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .crust-hero-top {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .crust-hero-top-label {
          padding: 7px 15px;
          border: 1.5px dashed rgba(247,237,223,.9);
          border-radius: 6px;
          color: #F5EDDF;
          background: rgba(91,0,25,.12);
          font: 900 .75rem 'Barlow Condensed', sans-serif;
          letter-spacing: .13em;
          transform: rotate(-2deg);
        }

        .crust-hero-top-pill {
          padding: 7px 15px;
          border-radius: 999px;
          background: #FEB914;
          color: #21150F;
          font: 900 .75rem 'Barlow Condensed', sans-serif;
          letter-spacing: .12em;
          transform: rotate(1deg);
        }

        .crust-hero-bottom {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: end;
          gap: 20px;
          width: 100%;
        }

        /* Left editorial text */
        .crust-side-intro {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-self: start;
          color: #F5EDDF;
          font-family: 'Archivo', sans-serif;
          font-weight: 900;
          font-size: clamp(1.05rem, 2.5vw, 2.25rem);
          line-height: .98;
          letter-spacing: -.045em;
          text-transform: uppercase;
          max-width: 350px;
        }

        .crust-side-small {
          margin-top: 12px;
          font: 800 .69rem 'Barlow Condensed', sans-serif;
          letter-spacing: .13em;
          color: #FEB914;
        }

        /* Scroll */
        .crust-scroll {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          color: #F5EDDF;
          font: 900 .65rem 'Barlow Condensed', sans-serif;
          letter-spacing: .18em;
        }

        .crust-scroll-line {
          display: block;
          height: 30px;
          width: 2px;
          background: #F5EDDF;
          transform-origin: top;
          animation: crust-scroll-animation 1.5s ease-in-out infinite;
        }

        .crust-scroll svg {
          color: #FEB914;
        }

        /* Right opening-hours text */
        .crust-side-hours {
          justify-self: end;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 7px;
          color: #F5EDDF;
          text-align: right;
          text-decoration: none;
          pointer-events: auto;
        }

        .crust-hours-kicker {
          font: 900 .72rem 'Barlow Condensed', sans-serif;
          letter-spacing: .16em;
        }

        .crust-side-hours strong {
          font-family: 'Archivo', sans-serif;
          font-size: clamp(1.65rem, 3.3vw, 3.1rem);
          font-weight: 900;
          line-height: .91;
          letter-spacing: -.055em;
          color: #FEB914;
        }

        .crust-hours-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 7px;
          font: 900 .7rem 'Barlow Condensed', sans-serif;
          letter-spacing: .13em;
          border-bottom: 1px solid rgba(245,237,223,.65);
          padding-bottom: 7px;
        }

        .crust-side-hours:hover .crust-hours-link {
          gap: 14px;
        }

        @keyframes crust-scroll-animation {
          0%, 100% {
            transform: scaleY(.45);
            opacity: .5;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }

        @media (max-width: 700px) {

          .crust-hero-overlay {
            padding: 100px 17px 24px;
          }

          .crust-hero-bottom {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .crust-scroll {
            display: none;
          }

          .crust-side-intro {
            font-size: clamp(1rem, 4vw, 1.5rem);
          }

          .crust-side-hours strong {
            font-size: clamp(1.4rem, 5vw, 2rem);
          }

          .crust-side-small {
            font-size: .58rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .crust-scroll-line {
            animation: none;
          }
        }

      `}</style>

    </div>
  );
}