// Árvores e cactos. Cada tipo é desenhado de uma vez só, com todas as suas cópias.
import { applyRollingLogShader } from './rollingLog.js';
import { DECORACOES } from '../world/decoracao.js';
import { wrapRelativeCoord } from '../world/terreno.js';
const THREE = globalThis.THREE;

const peca = (geo, cor, x, y, z = 0, giro = 0) => ({ geo: geo.rotateZ(giro).translate(x, y, z), cor });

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
  ]
};

// Junta as peças em uma geometria só, com a cor guardada nos vértices.
function juntar(pecas) {
  const posicoes = [];
  const cores = [];
  for (const { geo, cor } of pecas) {
    const g = geo.toNonIndexed();
    const c = new THREE.Color(cor);
    posicoes.push(...g.attributes.position.array);
    for (let i = 0; i < g.attributes.position.count; i++) cores.push(c.r, c.g, c.b);
    g.dispose();
    geo.dispose();
  }
  const junta = new THREE.BufferGeometry();
  junta.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  junta.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  junta.computeVertexNormals();
  return junta;
}

export function criarDecoracao() {
  const grupo = new THREE.Group();
  const material = applyRollingLogShader(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const conjuntos = Object.keys(MODELOS).map((tipo) => {
    const itens = DECORACOES.filter((d) => d.tipo === tipo);
    const mesh = new THREE.InstancedMesh(juntar(MODELOS[tipo]()), material, itens.length);
    mesh.castShadow = true;
    mesh.frustumCulled = false; // as cópias estão espalhadas pelo mundo todo
    grupo.add(mesh);
    return { mesh, itens };
  });

  const boneco = new THREE.Object3D();
  let ultimoX = Infinity;
  let ultimoZ = Infinity;
  // Só recalcula depois de andar um pouco: quem troca de lado está além do horizonte
  const atualizar = (px, pz) => {
    if (Math.hypot(px - ultimoX, pz - ultimoZ) < 1) return;
    ultimoX = px;
    ultimoZ = pz;
    for (const { mesh, itens } of conjuntos) {
      itens.forEach((d, i) => {
        boneco.position.set(wrapRelativeCoord(d.x, px), d.y, wrapRelativeCoord(d.z, pz));
        boneco.rotation.y = d.giro;
        boneco.scale.setScalar(d.escala);
        boneco.updateMatrix();
        mesh.setMatrixAt(i, boneco.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  return { grupo, atualizar };
}
