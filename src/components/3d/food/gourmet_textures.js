/**
 * Authentic Neapolitan Wood-Fired Pizza Material Shaders
 * Clearcoat, glossy olive oil pools, blistered San Marzano tomato, Fior di Latte mozzarella
 */
import * as THREE from 'three';
import { fbm, noise3, rng, smoothstep } from './noise';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c, { srgb = true, repeat = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * 1. Rich San Marzano Tomato Sauce & Fior di Latte Mozzarella Top Surface
 */

export function createGourmetPizzaTop() {
  const W = 1024;
  const col = canvas(W, W);
  const bmp = canvas(W, W);
  const rough = canvas(W, W);

  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');
  const rc = rough.getContext('2d');

  const ci = cc.createImageData(W, W);
  const bi = bc.createImageData(W, W);
  const ri = rc.createImageData(W, W);

  // Natural San Marzano tomato colors
  const sauceDark = hex('#8F3022');
  const sauceMid = hex('#BD4731');
  const sauceLight = hex('#DA6548');

  // Build the tomato sauce surface
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const v = y / W;

      const d = Math.hypot(u - 0.5, v - 0.5) * 2;

      const n = fbm(u * 8, v * 8, 3.4, 4);
      const fine = noise3(u * 65, v * 65, 2.1);
      const grain = noise3(u * 150, v * 150, 5.4);

      let c = mix(
        sauceDark,
        sauceMid,
        smoothstep(-0.35, 0.25, n)
      );

      c = mix(
        c,
        sauceLight,
        smoothstep(0.2, 0.7, n) * 0.2
      );

      // Slightly darker, uneven sauce boundary
      c = mix(
        c,
        sauceDark,
        smoothstep(0.88, 1.0, d) * 0.18
      );

      const variation = fine * 5 + grain * 2;

      const i = (y * W + x) * 4;

      ci.data[i] = Math.min(255, Math.max(0, c[0] + variation));
      ci.data[i + 1] = Math.min(255, Math.max(0, c[1] + variation));
      ci.data[i + 2] = Math.min(255, Math.max(0, c[2] + variation));
      ci.data[i + 3] = 255;

      // Subtle tomato pulp relief
      const height = 0.48 + n * 0.07 + grain * 0.015;
      const h = Math.min(255, Math.max(0, height * 255));

      bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = h;
      bi.data[i + 3] = 255;

      // Sauce is naturally less glossy than oil
      const roughness = 0.78 + fine * 0.035;
      const rv = Math.min(255, Math.max(0, roughness * 255));

      ri.data[i] = ri.data[i + 1] = ri.data[i + 2] = rv;
      ri.data[i + 3] = 255;
    }
  }

  cc.putImageData(ci, 0, 0);
  bc.putImageData(bi, 0, 0);
  rc.putImageData(ri, 0, 0);

  const rand = rng(88);
  const cheeseCenters = [];

  // Smooth irregular mozzarella pools
  function makeBlobPath(ctx, points) {
    const n = points.length;

    ctx.beginPath();

    for (let i = 0; i < n; i++) {
      const p = points[i];
      const next = points[(i + 1) % n];

      const mx = (p.x + next.x) * 0.5;
      const my = (p.y + next.y) * 0.5;

      if (i === 0) {
        const prev = points[n - 1];
        ctx.moveTo((prev.x + p.x) * 0.5, (prev.y + p.y) * 0.5);
      }

      ctx.quadraticCurveTo(p.x, p.y, mx, my);
    }

    ctx.closePath();
  }

  for (let i = 0; i < 22; i++) {
    const rho = Math.sqrt(rand()) * 0.66;
    const angle = rand() * Math.PI * 2;

    const cx = (0.5 + Math.cos(angle) * rho * 0.45) * W;
    const cy = (0.5 + Math.sin(angle) * rho * 0.45) * W;

    const rx = (0.035 + rand() * 0.045) * W;
    const ry = rx * (0.65 + rand() * 0.5);
    const rotation = rand() * Math.PI * 2;

    const points = [];

    for (let j = 0; j < 12; j++) {
      const a = (j / 12) * Math.PI * 2;
      const k = 0.84 + rand() * 0.28;

      points.push({
        x: Math.cos(a) * rx * k,
        y: Math.sin(a) * ry * k,
      });
    }

    cheeseCenters.push({ cx, cy, rx, ry });

    // Cheese color
    cc.save();
    cc.translate(cx, cy);
    cc.rotate(rotation);

    makeBlobPath(cc, points);

    const cheeseGradient = cc.createRadialGradient(
      0, -ry * 0.08, 0,
      0, 0, Math.max(rx, ry) * 1.1
    );

    cheeseGradient.addColorStop(0, '#FFF4DF');
    cheeseGradient.addColorStop(0.55, '#F5E7CB');
    cheeseGradient.addColorStop(0.82, '#EFD9B3');
    cheeseGradient.addColorStop(1, 'rgba(219,177,119,0)');

    cc.fillStyle = cheeseGradient;
    cc.fill();

    cc.restore();

    // Cheese surface relief
    bc.save();
    bc.translate(cx, cy);
    bc.rotate(rotation);

    makeBlobPath(bc, points);

    const bumpGradient = bc.createRadialGradient(
      0, 0, 0,
      0, 0, Math.max(rx, ry)
    );

    bumpGradient.addColorStop(0, '#D1D1D1');
    bumpGradient.addColorStop(0.7, '#BDBDBD');
    bumpGradient.addColorStop(1, '#929292');

    bc.fillStyle = bumpGradient;
    bc.fill();

    bc.restore();

    // Cheese has a slightly smoother surface than sauce
    rc.save();
    rc.translate(cx, cy);
    rc.rotate(rotation);

    makeBlobPath(rc, points);

    const roughGradient = rc.createRadialGradient(
      0, 0, 0,
      0, 0, Math.max(rx, ry)
    );

    roughGradient.addColorStop(0, '#ADADAD');
    roughGradient.addColorStop(0.75, '#BEBEBE');
    roughGradient.addColorStop(1, '#C9C9C9');

    rc.fillStyle = roughGradient;
    rc.fill();

    rc.restore();
  }

  // A few larger melted mozzarella islands keep the cheese visually distinct
  // from the tomato instead of allowing the whole top to read as one red plane.
  const cheeseIslands = [
    [0.27, 0.31, 0.11, 0.075],
    [0.58, 0.44, 0.095, 0.070],
    [0.68, 0.68, 0.085, 0.060],
    [0.34, 0.72, 0.105, 0.070],
  ];

  for (const [u, v, rx, ry] of cheeseIslands) {
    const x = u * W;
    const y = v * W;
    const islandRx = rx * W;
    const islandRy = ry * W;
    cc.save();
    cc.translate(x, y);
    cc.rotate(rand() * Math.PI);
    cc.scale(1, islandRy / islandRx);
    cc.beginPath();
    cc.arc(0, 0, islandRx, 0, Math.PI * 2);
    cc.fillStyle = '#FFF0CA';
    cc.fill();
    cc.restore();

    bc.save();
    bc.translate(x, y);
    bc.scale(1, islandRy / islandRx);
    bc.beginPath();
    bc.arc(0, 0, islandRx, 0, Math.PI * 2);
    bc.fillStyle = '#CCCCCC';
    bc.fill();
    bc.restore();
  }

  // Small golden mozzarella blisters
  for (let i = 0; i < 34; i++) {
    const pool = cheeseCenters[Math.floor(rand() * cheeseCenters.length)];

    const x = pool.cx + (rand() - 0.5) * pool.rx * 1.1;
    const y = pool.cy + (rand() - 0.5) * pool.ry * 1.1;

    const r = 3 + rand() * 8;

    const g = cc.createRadialGradient(x, y, 0, x, y, r);

    g.addColorStop(0, 'rgba(151,75,30,0.45)');
    g.addColorStop(0.5, 'rgba(201,137,70,0.3)');
    g.addColorStop(1, 'rgba(201,137,70,0)');

    cc.fillStyle = g;
    cc.beginPath();
    cc.arc(x, y, r, 0, Math.PI * 2);
    cc.fill();
  }

  // A few tiny olive oil glints, not large shiny pools
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2;
    const rho = Math.sqrt(rand()) * 0.75;

    const x = (0.5 + Math.cos(a) * rho * 0.5) * W;
    const y = (0.5 + Math.sin(a) * rho * 0.5) * W;

    const r = 7 + rand() * 10;

    const g = cc.createRadialGradient(x, y, 0, x, y, r);

    g.addColorStop(0, 'rgba(255,228,164,0.2)');
    g.addColorStop(0.6, 'rgba(213,170,86,0.09)');
    g.addColorStop(1, 'rgba(213,170,86,0)');

    cc.fillStyle = g;
    cc.beginPath();
    cc.arc(x, y, r, 0, Math.PI * 2);
    cc.fill();

    // Locally smoother surface for the oil
    rc.fillStyle = '#777777';
    rc.beginPath();
    rc.arc(x, y, r * 0.65, 0, Math.PI * 2);
    rc.fill();
  }

  // Fine oregano and pepper
  for (let i = 0; i < 190; i++) {
    const x = rand() * W;
    const y = rand() * W;

    const d = Math.hypot(x - W / 2, y - W / 2);

    if (d > W * 0.43) continue;

    cc.fillStyle = rand() > 0.55
      ? 'rgba(48,39,23,0.45)'
      : 'rgba(45,78,36,0.45)';

    cc.beginPath();
    cc.ellipse(
      x, y,
      0.7 + rand() * 1.1,
      0.5 + rand() * 0.8,
      rand() * Math.PI,
      0,
      Math.PI * 2
    );
    cc.fill();
  }

  return {
    map: tex(col),
    bumpMap: tex(bmp, { srgb: false }),
    roughnessMap: tex(rough, { srgb: false }),
  };
}

/**
 * 2. Authentic Sourdough Cornicione Crust (Leopard char, toasted golden flour)
 */
export function createGourmetCrust() {
  const W = 1024, H = 256;
  const col = canvas(W, H);
  const bmp = canvas(W, H);
  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');

  const dark = hex('#7A3A16');
  const mid = hex('#C47A35');
  const golden = hex('#E8AD59');
  const light = hex('#F7D89B');
  const flour = hex('#FBF4DE');

  const ci = cc.createImageData(W, H);
  const bi = bc.createImageData(W, H);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const v = y / H;
      const a = u * Math.PI * 2;
      const cx = Math.cos(a) * 2.5;
      const cz = Math.sin(a) * 2.5;

      const n = fbm(cx, v * 2.2, cz, 5);
      const fine = noise3(cx * 10, v * 16, cz * 10) * 0.5;

      let c = mix(dark, mid, smoothstep(-0.6, 0.1, n));
      c = mix(c, golden, smoothstep(0.1, 0.6, n));
      c = mix(c, light, smoothstep(0.6, 0.9, n) * 0.75);

      // Light dusting of toasted flour
      const f = smoothstep(0.65, 0.92, noise3(cx * 2 + 5, v * 4, cz * 2)) * 0.35;
      c = mix(c, flour, f);

      const i = (y * H + x) * 4;
      ci.data[i] = Math.min(255, Math.max(0, c[0] + fine * 8));
      ci.data[i + 1] = Math.min(255, Math.max(0, c[1] + fine * 6));
      ci.data[i + 2] = Math.min(255, Math.max(0, c[2] + fine * 4));
      ci.data[i + 3] = 255;

      bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = Math.min(255, Math.max(0, (0.5 + n * 0.3 + fine * 0.15) * 255));
      bi.data[i + 3] = 255;
    }
  }
  cc.putImageData(ci, 0, 0);
  bc.putImageData(bi, 0, 0);

  // Iconic Neapolitan Leopard Spots (blistered dark crust charring)
  const r = rng(55);
  for (let i = 0; i < 32; i++) {
    const x = r() * W;
    const y = (0.15 + r() * 0.7) * H;
    const rx = 3 + r() * 9;
    const ry = 2 + r() * 6;
    const spot = cc.createRadialGradient(x, y, 1, x, y, rx);
    spot.addColorStop(0, 'rgba(99, 45, 18, 0.78)');
    spot.addColorStop(0.55, 'rgba(137, 72, 30, 0.48)');
    spot.addColorStop(1, 'rgba(137, 72, 30, 0)');
    cc.fillStyle = spot;
    cc.beginPath();
    cc.ellipse(x, y, rx, ry, r() * Math.PI, 0, Math.PI * 2);
    cc.fill();
  }

  return {
    map: tex(col, { repeat: true }),
    bumpMap: tex(bmp, { srgb: false, repeat: true }),
  };
}
