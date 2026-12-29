import { caixa, cone, juntar, tubo, materialDeCores } from './pecas.js';
import { applyRollingLogShader } from './rollingLog.js';
const THREE = globalThis.THREE;

export function buildMiraMesh() {
  const mira = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.3, 4, 1).rotateX(-Math.PI / 2),
    applyRollingLogShader(new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9, depthWrite: false }))
  );
  mira.visible = false;
  return mira;
}

// Ponto de descanso: fogueira com pedras em volta e uma barraca atrás.
export function buildFogueiraMesh() {
  const grupo = new THREE.Group();
  const pedras = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return caixa(0x64748b, [0.34, 0.26, 0.34], [Math.cos(a) * 0.85, 0.13, Math.sin(a) * 0.85], [0, -a, 0]);
  });
  const lenha = [0.5, 2.1].map((giro) => caixa(0x78350f, [1.2, 0.18, 0.2], [0, 0.16, 0], [0, giro, 0]));
  const barraca = cone(0xb45309, 1.5, 2, 4, [2.3, 1, -1.4], [0, Math.PI / 4, 0]);
  const porta = cone(0x451a03, 0.5, 1.1, 3, [0, 0, 0]);
  porta.geo.scale(1, 1, 0.3).translate(2.3, 0.55, -0.55);
  const base = new THREE.Mesh(
    juntar([...pedras, ...lenha, barraca, porta]),
    applyRollingLogShader(materialDeCores())
  );
  base.castShadow = true;
  grupo.add(base);

  const chama = new THREE.Mesh(
    juntar([tubo(0xf97316, 0, 0.48, 1.4, 5, [0, 0.7, 0]), tubo(0xfde047, 0, 0.28, 0.8, 5, [0, 0.42, 0.26])]),
    applyRollingLogShader(new THREE.MeshBasicMaterial({ vertexColors: true }))
  );
  chama.name = 'Chama';
  chama.position.y = 0.2;
  grupo.add(chama);
  return grupo;
}

// Libera a memória de vídeo de um modelo que não será mais usado.
export function descartar(objeto) {
  objeto.traverse((o) => {
    if (o.userData.compartilhado) return; // outras cópias ainda usam
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
}
