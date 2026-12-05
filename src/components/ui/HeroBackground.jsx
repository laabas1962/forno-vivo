import React from 'react';

export default function HeroBackground() {
  return (
    <>
      <div className="crust-background">
        <div className="crust-background-glow" />
        <div className="crust-background-shape crust-shape-one" />
        <div className="crust-background-shape crust-shape-two" />
        <div className="crust-background-shape crust-shape-three" />
        <div className="crust-background-grain" />
      </div>

      <style>{`
        .crust-background {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 45%, #B3213B 0%, transparent 58%),
            linear-gradient(145deg, #8C1028 0%, #A51B35 45%, #7D0D25 100%);
          pointer-events: none;
        }

        .crust-background-glow {
          position: absolute;
          width: 70%;
          height: 90%;
          left: 15%;
          top: 5%;
          border-radius: 50%;
          background: rgba(255, 151, 106, 0.12);
          filter: blur(90px);
        }

        .crust-background-shape {
          position: absolute;
          border: 1px solid rgba(255, 224, 194, 0.12);
          border-radius: 48% 52% 63% 37% / 44% 38% 62% 56%;
          pointer-events: none;
        }

        .crust-shape-one {
          width: 48vw;
          height: 38vw;
          left: -18vw;
          top: 12%;
          background: rgba(116, 10, 27, 0.09);
          transform: rotate(-24deg);
          animation: crust-shape-float-one 22s ease-in-out infinite alternate;
        }

        .crust-shape-two {
          width: 40vw;
          height: 50vw;
          right: -16vw;
          bottom: -22%;
          background: rgba(255, 173, 125, 0.08);
          transform: rotate(32deg);
          animation: crust-shape-float-two 26s ease-in-out infinite alternate;
        }

        .crust-shape-three {
          width: 25vw;
          height: 22vw;
          left: 40%;
          top: -18%;
          border-color: rgba(95, 9, 23, 0.12);
          transform: rotate(12deg);
          animation: crust-shape-float-three 19s ease-in-out infinite alternate;
        }

        .crust-background-grain {
          position: absolute;
          inset: 0;
          opacity: 0.12;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E");
        }

        @keyframes crust-shape-float-one {
          from { transform: translate(-1%, -1%) rotate(-24deg); }
          to { transform: translate(5%, 4%) rotate(-12deg); }
        }

        @keyframes crust-shape-float-two {
          from { transform: translate(1%, 2%) rotate(32deg); }
          to { transform: translate(-5%, -4%) rotate(18deg); }
        }

        @keyframes crust-shape-float-three {
          from { transform: translateY(0) rotate(12deg); }
          to { transform: translateY(8%) rotate(25deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .crust-background-shape {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}