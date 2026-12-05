import * as THREE from 'three';
import { createCrustMaps, createCheeseMaps, createTomatoMaps, createPepperoniMaps } from './food/textures';

export function createPizzaTopTexture() {
  const cheese = createCheeseMaps(88);
  return cheese.map;
}

export function createPizzaBumpTexture() {
  const cheese = createCheeseMaps(88);
  return cheese.bumpMap;
}

export function createCrustTexture() {
  const crust = createCrustMaps(77);
  return crust.map;
}

export function createPepperoniTexture() {
  return createPepperoniMaps(66);
}

export function createMushroomTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c7ad91';
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
