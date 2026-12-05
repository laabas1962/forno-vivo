// Simplex / Perlin noise implementation for procedural food sculpting
export function smoothstep(min, max, value) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 3D Value / Perlin gradient noise
const perm = new Uint8Array(512);
const gradP = new Float32Array(512 * 3);
{
  const r = rng(12345);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
    const a = r() * Math.PI * 2;
    const z = r() * 2 - 1;
    const rad = Math.sqrt(1 - z * z);
    gradP[i * 3] = rad * Math.cos(a);
    gradP[i * 3 + 1] = rad * Math.sin(a);
    gradP[i * 3 + 2] = z;
  }
}

export function noise3(x, y, z) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;
  const fx = x - Math.floor(x);
  const fy = y - Math.floor(y);
  const fz = z - Math.floor(z);
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const w = fz * fz * fz * (fz * (fz * 6 - 15) + 10);

  const dot = (idx, rx, ry, rz) => {
    const i = perm[idx] * 3;
    return gradP[i] * rx + gradP[i + 1] * ry + gradP[i + 2] * rz;
  };

  const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z;
  const B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;

  const res = lerp(
    lerp(
      lerp(dot(AA, fx, fy, fz), dot(BA, fx - 1, fy, fz), u),
      lerp(dot(AB, fx, fy - 1, fz), dot(BB, fx - 1, fy - 1, fz), u),
      v
    ),
    lerp(
      lerp(dot(AA + 1, fx, fy, fz - 1), dot(BA + 1, fx - 1, fy, fz - 1), u),
      lerp(dot(AB + 1, fx, fy - 1, fz - 1), dot(BB + 1, fx - 1, fy - 1, fz - 1), u),
      v
    ),
    w
  );
  return res;
}

export function fbm(x, y, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2;
    amp *= 0.5;
  }
  return val;
}
