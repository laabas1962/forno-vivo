import * as THREE from "three";

function seededRandom(seed = 1234) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvasTexture(canvas, color = true, repeat = false) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  texture.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext("2d") };
}

export function createCrustMaps(seed = 11) {
  const rand = seededRandom(seed);
  const w = 1024, h = 256;
  const color = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const rough = makeCanvas(w, h);

  const g = color.ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#f4c78e");
  g.addColorStop(.22, "#dfa365");
  g.addColorStop(.55, "#bd773f");
  g.addColorStop(1, "#81451f");
  color.ctx.fillStyle = g;
  color.ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 11500; i++) {
    const x = rand() * w, y = rand() * h, r = .5 + rand() * 2.2;
    color.ctx.fillStyle = rand() > .5 ? "rgba(255,229,183,.2)" : "rgba(77,35,13,.15)";
    color.ctx.beginPath();
    color.ctx.arc(x, y, r, 0, Math.PI * 2);
    color.ctx.fill();
  }

  for (let i = 0; i < 125; i++) {
    const x = rand() * w, y = rand() * h;
    const rx = 5 + rand() * 19, ry = 3 + rand() * 12;
    const spot = color.ctx.createRadialGradient(x, y, 1, x, y, rx);
    spot.addColorStop(0, "#3f1b0b");
    spot.addColorStop(.45, "#77401d");
    spot.addColorStop(1, "rgba(119,64,29,0)");
    color.ctx.fillStyle = spot;
    color.ctx.beginPath();
    color.ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    color.ctx.fill();
  }

  bump.ctx.fillStyle = "#777";
  bump.ctx.fillRect(0, 0, w, h);
  rough.ctx.fillStyle = "#bdbdbd";
  rough.ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 8500; i++) {
    const x = rand() * w, y = rand() * h, s = 1 + rand() * 3;
    bump.ctx.fillStyle = rand() > .5 ? "#aaa" : "#505050";
    bump.ctx.fillRect(x, y, s, s);
    rough.ctx.fillStyle = rand() > .5 ? "#e0e0e0" : "#999";
    rough.ctx.fillRect(x, y, s, s);
  }

  return {
    map: canvasTexture(color.canvas),
    bumpMap: canvasTexture(bump.canvas, false),
    roughnessMap: canvasTexture(rough.canvas, false),
  };
}

export function createCheeseMaps(seed = 22) {
  const rand = seededRandom(seed);
  const size = 512;
  const color = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const rough = makeCanvas(size, size);

  const g = color.ctx.createRadialGradient(190, 160, 20, 256, 256, 380);
  g.addColorStop(0, "#fffdf3");
  g.addColorStop(.65, "#f5e7c4");
  g.addColorStop(1, "#dfc38e");
  color.ctx.fillStyle = g;
  color.ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 100; i++) {
    const x = rand() * size, y = rand() * size;
    const rx = 5 + rand() * 31, ry = 5 + rand() * 25;
    const blob = color.ctx.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
    blob.addColorStop(0, "rgba(255,255,248,.75)");
    blob.addColorStop(.7, "rgba(255,243,207,.35)");
    blob.addColorStop(1, "rgba(255,243,207,0)");
    color.ctx.fillStyle = blob;
    color.ctx.beginPath();
    color.ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    color.ctx.fill();
  }

  for (let i = 0; i < 65; i++) {
    const x = rand() * size, y = rand() * size, r = 2 + rand() * 8;
    const blister = color.ctx.createRadialGradient(x, y, 0, x, y, r);
    blister.addColorStop(0, "#9d4e22");
    blister.addColorStop(.45, "#d18a43");
    blister.addColorStop(1, "rgba(209,138,67,0)");
    color.ctx.fillStyle = blister;
    color.ctx.beginPath();
    color.ctx.arc(x, y, r, 0, Math.PI * 2);
    color.ctx.fill();
  }

  bump.ctx.fillStyle = "#888";
  bump.ctx.fillRect(0, 0, size, size);
  rough.ctx.fillStyle = "#aaa";
  rough.ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6000; i++) {
    const x = rand() * size, y = rand() * size;
    bump.ctx.fillStyle = rand() > .5 ? "#b7b7b7" : "#666";
    bump.ctx.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
    rough.ctx.fillStyle = rand() > .5 ? "#d8d8d8" : "#858585";
    rough.ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: canvasTexture(color.canvas),
    bumpMap: canvasTexture(bump.canvas, false),
    roughnessMap: canvasTexture(rough.canvas, false),
  };
}

export function createTomatoMaps(seed = 33) {
  const rand = seededRandom(seed);
  const { canvas, ctx } = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(180, 150, 10, 256, 256, 360);
  g.addColorStop(0, "#e34b35");
  g.addColorStop(.65, "#b51e19");
  g.addColorStop(1, "#74100f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512, y = rand() * 512;
    ctx.fillStyle = rand() > .5 ? "rgba(255,190,145,.18)" : "rgba(80,0,0,.12)";
    ctx.beginPath();
    ctx.arc(x, y, .5 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(canvas);
}

export function createPepperoniMaps(seed = 44) {
  const rand = seededRandom(seed);
  const { canvas, ctx } = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(180, 150, 10, 256, 256, 360);
  g.addColorStop(0, "#c52d25");
  g.addColorStop(.7, "#8f1715");
  g.addColorStop(1, "#4b0909");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const x = rand() * 512, y = rand() * 512, r = 1 + rand() * 5;
    ctx.fillStyle = rand() > .45 ? "rgba(255,229,205,.75)" : "rgba(45,5,4,.45)";
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.3, r, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(canvas);
}

export function createBasilMaps(seed = 55) {
  const rand = seededRandom(seed);
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = "#376c32";
  ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1000; i++) {
    ctx.strokeStyle = rand() > .5 ? "rgba(155,190,90,.28)" : "rgba(13,48,20,.25)";
    ctx.lineWidth = .5 + rand() * 1.5;
    ctx.beginPath();
    const x = rand() * 256, y = rand() * 512;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rand() * 16 - 8, y + 10, x + rand() * 10 - 5, y + 20);
    ctx.stroke();
  }
  return canvasTexture(canvas);
}
