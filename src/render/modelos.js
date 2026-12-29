import { applyRollingLogShader } from './rollingLog.js';
const THREE = globalThis.THREE;

export function buildSlimeMesh(color, applyShader = true) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({
    color,
    transparent: true,
    opacity: 0.86
  });
  if (applyShader) applyRollingLogShader(bodyMat);

  const body = new THREE.Group();
  body.name = 'SlimeBody';

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68), bodyMat);
  dome.position.y = 0.28;
  dome.scale.set(1.15, 0.92, 1.05);
  dome.castShadow = true;
  body.add(dome);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 0.26, 10), bodyMat);
  base.position.y = 0.13;
  body.add(base);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  if (applyShader) applyRollingLogShader(eyeMat);

  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.08), eyeMat);
  leftEye.position.set(-0.2, 0.45, 0.56);
  body.add(leftEye);

  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.08), eyeMat);
  rightEye.position.set(0.2, 0.45, 0.56);
  body.add(rightEye);

  group.add(body);

  return group;
}

// Libera a memória de vídeo de um modelo que não será mais usado.
export function descartar(objeto) {
  objeto.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
}
