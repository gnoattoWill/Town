// Árvores e cactos. Cada tipo é desenhado de uma vez só, com todas as suas cópias.
import { applyRollingLogShader } from './rollingLog.js';
import { juntar, peca as pecaSolta } from './pecas.js';
import { DECORACOES, plantasEmVolta } from '../world/decoracao.js';
const THREE = globalThis.THREE;

const peca = (geo, cor, x, y, z = 0, giro = 0) => pecaSolta(geo, cor, [x, y, z], [0, 0, giro]);

const MODELOS = {
  arvore: () => [
    peca(new THREE.CylinderGeometry(0.2, 0.28, 1.1, 5), 0x78350f, 0, 0.55),
    peca(new THREE.ConeGeometry(1.2, 1.7, 6), 0x15803d, 0, 1.75),
    peca(new THREE.ConeGeometry(0.95, 1.5, 6), 0x1a9147, 0, 2.7),
    peca(new THREE.ConeGeometry(0.65, 1.2, 6), 0x22a352, 0, 3.6)
  ],
  pinheiro: () => [
    peca(new THREE.CylinderGeometry(0.2, 0.28, 1.1, 5), 0x5b2a0c, 0, 0.55),
    peca(new THREE.ConeGeometry(1.15, 1.9, 6), 0x0b4a2a, 0, 1.85),
    peca(new THREE.ConeGeometry(0.9, 1.7, 6), 0x0e5a33, 0, 3),
    peca(new THREE.ConeGeometry(0.6, 1.5, 6), 0x126b3d, 0, 4.1)
  ],
  cacto: () => [
    peca(new THREE.CylinderGeometry(0.28, 0.32, 2.4, 6), 0x4d7c0f, 0, 1.2),
    peca(new THREE.CylinderGeometry(0.15, 0.17, 0.95, 5), 0x4d7c0f, 0.55, 1.3, 0, -0.75),
    peca(new THREE.CylinderGeometry(0.15, 0.17, 0.95, 5), 0x4d7c0f, -0.55, 1.05, 0, 0.75)
  ],
  pinheiroNevado: () => [
    peca(new THREE.CylinderGeometry(0.2, 0.28, 1.1, 5), 0x4a3426, 0, 0.55),
    peca(new THREE.ConeGeometry(1.15, 1.9, 6), 0x2c6b6a, 0, 1.85),
    peca(new THREE.ConeGeometry(0.95, 1.6, 6), 0x9fb9c9, 0, 3),
    peca(new THREE.ConeGeometry(0.62, 1.5, 6), 0xb4c6d4, 0, 4.1)
  ],
  arvoreSeca: () => [
    peca(new THREE.CylinderGeometry(0.1, 0.3, 2.9, 5), 0x2b2022, 0, 1.45),
    peca(new THREE.CylinderGeometry(0.05, 0.13, 1.5, 4), 0x33272a, 0.5, 2.1, 0, -0.8),
    peca(new THREE.CylinderGeometry(0.05, 0.12, 1.2, 4), 0x33272a, -0.42, 1.75, 0, 0.85),
    peca(new THREE.CylinderGeometry(0.03, 0.08, 0.9, 4), 0x33272a, -0.2, 2.9, 0, 0.5)
  ]
};

// Devolve { grupo, atualizar(px, pz) }. Chamar atualizar a cada quadro: só refaz a lista depois de alguns passos.
const PASSO_PARA_REFAZER = 5;
export function criarDecoracao() {
  const grupo = new THREE.Group();
  const material = applyRollingLogShader(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const boneco = new THREE.Object3D();
  const matrizes = new Map(DECORACOES.map((d) => {
    boneco.position.set(d.x, d.y, d.z);
    boneco.rotation.y = d.giro;
    boneco.scale.setScalar(d.escala);
    boneco.updateMatrix();
    return [d, boneco.matrix.clone()];
  }));

  const criar = (geo, quantas, sombra) => {
    const mesh = new THREE.InstancedMesh(geo, material, quantas);
    mesh.castShadow = sombra;
    mesh.frustumCulled = false; // as cópias estão espalhadas
    grupo.add(mesh);
    return mesh;
  };
  const tipos = {};
  for (const tipo of Object.keys(MODELOS)) {
    const quantas = DECORACOES.filter((d) => d.tipo === tipo).length;
    const geo = juntar(MODELOS[tipo]());
    tipos[tipo] = { perto: criar(geo, quantas, true), longe: criar(geo, quantas, false) };
  }

  let ultimoX = Infinity;
  let ultimoZ = Infinity;
  function atualizar(px, pz) {
    if (Math.hypot(px - ultimoX, pz - ultimoZ) < PASSO_PARA_REFAZER) return;
    ultimoX = px;
    ultimoZ = pz;
    const plantas = plantasEmVolta(px, pz);
    for (const faixa of ['perto', 'longe']) {
      for (const t of Object.values(tipos)) t[faixa].count = 0;
      for (const d of plantas[faixa]) {
        const mesh = tipos[d.tipo][faixa];
        mesh.setMatrixAt(mesh.count++, matrizes.get(d));
      }
      for (const t of Object.values(tipos)) {
        t[faixa].visible = t[faixa].count > 0;
        t[faixa].instanceMatrix.needsUpdate = true;
      }
    }
  }
  return { grupo, atualizar };
}
