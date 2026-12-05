/**
 * Procedural Food Textures generated on 2D canvas at runtime (Topas system)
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
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function paint(w, h, fn) {
  const col = canvas(w, h);
  const bmp = canvas(w, h);
  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');
  const ci = cc.createImageData(w, h);
  const bi = bc.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b, k] = fn(x / w, y / h, x, y);
      const i = (y * w + x) * 4;
      ci.data[i] = r; ci.data[i + 1] = g; ci.data[i + 2] = b; ci.data[i + 3] = 255;
      const kk = Math.max(0, Math.min(255, k * 255));
      bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = kk; bi.data[i + 3] = 255;
    }
  }
  cc.putImageData(ci, 0, 0);
  bc.putImageData(bi, 0, 0);
  return { col, bmp };
}

/** Cured Chorizo / Pepperoni slice */
export function chorizo() {
  const W = 256;
  const R = W / 2;
  const { col, bmp } = paint(W, W, (u, v) => {
    const d = Math.hypot(u - 0.5, v - 0.5) * 2;
    const n = fbm(u * 6, v * 6, 3.3, 3);
    let c = mix(hex('#9E2216'), hex('#B83A22'), smoothstep(-0.4, 0.5, n));
    c = mix(c, hex('#7A160F'), smoothstep(0.55, 0.85, noise3(u * 30, v * 30, 1.7)) * 0.5);
    c = mix(c, hex('#4E0E0A'), smoothstep(0.9, 0.97, d));
    return [c[0], c[1], c[2], 0.45 + n * 0.1];
  });
  const r = rng(41);
  const cc = col.getContext('2d');
  const bc = bmp.getContext('2d');
  for (let i = 0; i < 70; i++) {
    const rho = Math.sqrt(r()) * 0.84;
    const a = r() * Math.PI * 2;
    const x = R + Math.cos(a) * rho * R;
    const y = R + Math.sin(a) * rho * R;
    const s = (0.018 + r() * r() * 0.05) * R;
    const pts = 7;
    for (const [ctx, fill] of [[cc, ['#F1D2C2', '#EBC0AC', '#F6E0D2'][Math.floor(r() * 3)]], [bc, '#B0B0B0']]) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let k = 0; k < pts; k++) {
        const t = (k / pts) * Math.PI * 2;
        const rr = s * (0.6 + 0.5 * Math.abs(Math.sin(t * 2 + i)));
        const px = x + Math.cos(t) * rr * 1.3;
        const py = y + Math.sin(t) * rr;
        if (k) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  for (let i = 0; i < 160; i++) {
    const rho = Math.sqrt(r()) * 0.86;
    const a = r() * Math.PI * 2;
    cc.fillStyle = r() < 0.7 ? 'rgba(120,20,10,0.8)' : 'rgba(40,10,8,0.8)';
    cc.beginPath();
    cc.arc(R + Math.cos(a) * rho * R, R + Math.sin(a) * rho * R, 0.6 + r() * 1.6, 0, Math.PI * 2);
    cc.fill();
  }
  return { map: tex(col), bump: tex(bmp, { srgb: false }) };
}

/** Lemon Slice Texture */
export function lemon() {
  const W = 512;
  const R = W / 2;
  const col = canvas(W, W);
  const bmp = canvas(W, W);
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');
  const r = rng(31);
  const disc = (ctx, rad, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(R, R, rad, 0, Math.PI * 2);
    ctx.fill();
  };
  disc(c, R, '#D8B70C');
  disc(c, R * 0.975, '#F3D21C');
  disc(c, R * 0.945, '#F7E7A6');
  disc(c, R * 0.925, '#FBF4DA');
  const pulp = c.createRadialGradient(R, R, R * 0.05, R, R, R * 0.87);
  pulp.addColorStop(0, '#F6EB9A');
  pulp.addColorStop(0.6, '#F1E06A');
  pulp.addColorStop(1, '#EBD651');
  disc(c, R * 0.87, pulp);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, W);
  disc(b, R * 0.93, '#8C8C8C');
  disc(b, R * 0.87, '#6E6E6E');

  const N = 10;
  const angles = [];
  let acc = r() * Math.PI;
  for (let i = 0; i < N; i++) {
    angles.push(acc);
    acc += ((Math.PI * 2) / N) * (0.85 + r() * 0.3);
  }
  const scale = (Math.PI * 2) / (acc - angles[0]);
  for (let i = 0; i < N; i++) angles[i] = angles[0] + (angles[i] - angles[0]) * scale;
  // Bright pulp membranes and a strong pale rind make the wedge geometry
  // readable at hero-camera size instead of appearing as a black/yellow oval.
  for (const [ctx, stroke] of [[c, '#FFF9C9'], [b, '#E8E8E8']]) {
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = ctx === c ? 4 : 3;
    ctx.lineCap = 'round';
    for (const angle of angles) {
      ctx.beginPath();
      ctx.moveTo(R + Math.cos(angle) * R * 0.08, R + Math.sin(angle) * R * 0.08);
      ctx.lineTo(R + Math.cos(angle) * R * 0.84, R + Math.sin(angle) * R * 0.84);
      ctx.stroke();
    }
    ctx.restore();
  }
  const tones = ['#F3E26C', '#EDD94F', '#F7EC98', '#E7D243', '#F1DF60'];
  for (let i = 0; i < N; i++) {
    const a0 = angles[i];
    const a1 = i + 1 < N ? angles[i + 1] : angles[0] + Math.PI * 2;
    const span = a1 - a0;
    for (let k = 0; k < 150; k++) {
      const rho = 0.13 + Math.sqrt(r()) * 0.71;
      const margin = 0.05 / Math.max(0.2, rho);
      const a = a0 + margin + r() * Math.max(0, span - margin * 2);
      const x = R + Math.cos(a) * rho * R;
      const y = R + Math.sin(a) * rho * R;
      const len = (0.045 + r() * 0.06) * R;
      const wid = (0.012 + r() * 0.014) * R * (0.6 + rho);
      for (const [ctx, fill, hi] of [
        [c, tones[Math.floor(r() * tones.length)], 'rgba(255,250,215,0.55)'],
        [b, 'rgba(225,225,225,0.9)', 'rgba(255,255,255,0.8)'],
      ]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = hi;
        ctx.beginPath();
        ctx.ellipse(len * 0.25, -wid * 0.25, len * 0.45, wid * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return { map: tex(c), bump: tex(b, { srgb: false }) };
}

export function rind() {
  const { col, bmp } = paint(512, 64, (u, v) => {
    const n = noise3(u * 60, v * 8, 2.1);
    const pore = smoothstep(0.35, 0.75, Math.abs(noise3(u * 180, v * 24, 5.3)));
    const k = 0.94 + n * 0.06 - pore * 0.05;
    return [244 * k, 212 * k, 30 * k, 0.6 - pore * 0.35 + n * 0.05];
  });
  return { map: tex(col), bump: tex(bmp, { srgb: false }) };
}
