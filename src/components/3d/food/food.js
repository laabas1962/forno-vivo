import * as THREE from "three";

export function makeLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.42);
  shape.bezierCurveTo(-0.42, -0.18, -0.34, 0.30, 0, 0.48);
  shape.bezierCurveTo(0.34, 0.30, 0.42, -0.18, 0, -0.42);
  const geometry = new THREE.ShapeGeometry(shape, 20);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeOnionRingGeometry(radius = 0.18, tube = 0.025) {
  return new THREE.TorusGeometry(radius, tube, 10, 48);
}

export function makeOliveGeometry() {
  const geometry = new THREE.SphereGeometry(0.14, 24, 16);
  geometry.scale(1.0, 0.78, 0.65);
  return geometry;
}

export function makeMushroomGeometry() {
  const cap = new THREE.SphereGeometry(0.19, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
  cap.scale(1.0, 0.72, 1.0);
  return cap;
}

export function makeShrimpGeometry() {
  const points = [
    new THREE.Vector3(-0.2, -0.08, 0),
    new THREE.Vector3(-0.14, 0.12, 0.02),
    new THREE.Vector3(0.02, 0.2, 0.04),
    new THREE.Vector3(0.18, 0.12, 0.02),
    new THREE.Vector3(0.2, -0.08, 0),
  ];
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 32, 0.075, 12, false);
}

export function makeTomatoSliceGeometry() {
  return new THREE.CylinderGeometry(0.17, 0.17, 0.045, 40);
}

export function makePepperoniGeometry() {
  return new THREE.CylinderGeometry(0.15, 0.15, 0.035, 40);
}
