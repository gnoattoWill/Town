// Decide o que precisa ser desenhado: só o que está na frente da câmera e antes do horizonte,
// sempre com a curva do mundo na conta e uma folga em volta. A lista só é refeita quando a câmera anda.
import { alcanceDaVista, queda } from '../world/curvatura.js';
const THREE = globalThis.THREE;

// Quanto a câmera pode andar sem refazer a lista. A folga tem de ser maior que isto.
const PASSO = 2.5;
const FOLGA = 4;
const ponto = new THREE.Vector3();

export function criarRecorte(topo) {
  const visao = new THREE.Frustum();
  const matriz = new THREE.Matrix4();
  const caixa = new THREE.Box3();
  const feito = { x: Infinity, y: 0, z: 0, recuo: 0, aspecto: 0, curva: 0 };
  let frente = 0;
  let centroZ = 0;
  let curva = 0;

  return {
    // Chamar depois de mover a câmera. Devolve true quando é hora de refazer as listas.
    atualizar(camera, grupo, novaCurva) {
      const p = camera.position;
      const recuo = p.z - grupo.z;
      const igual =
        Math.hypot(p.x - feito.x, p.z - feito.z) < PASSO && Math.abs(p.y - feito.y) < 0.5 &&
        Math.abs(recuo - feito.recuo) < 0.3 && camera.aspect === feito.aspecto && novaCurva === feito.curva;
      if (igual) return false;
      Object.assign(feito, { x: p.x, y: p.y, z: p.z, recuo, aspecto: camera.aspect, curva: novaCurva });
      visao.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      centroZ = grupo.z;
      curva = novaCurva;
      frente = alcanceDaVista(p.y, recuo, curva, topo) + FOLGA;
      return true;
    },
    // Caixa em coordenadas do mundo, antes da curva
    aparece(x0, x1, y0, y1, z0, z1) {
      if (z1 < centroZ - frente) return false;
      const [a, b] = [z0 - FOLGA - centroZ, z1 + FOLGA - centroZ];
      const perto = a <= 0 && b >= 0 ? 0 : Math.min(Math.abs(a), Math.abs(b));
      const longe = Math.max(Math.abs(a), Math.abs(b));
      caixa.min.set(x0 - FOLGA, y0 - queda(longe, curva) - 1, z0 - FOLGA);
      caixa.max.set(x1 + FOLGA, y1 - queda(perto, curva) + 1, z1 + FOLGA);
      return visao.intersectsBox(caixa);
    }
  };
}

// Junta vértices iguais e guarda os triângulos por pedaço. Cada desenho usa uma lista só, com os pedaços à vista.
// pedacos: [{ posicoes, extra }], extra com `tamanho` números por vértice.
export function malhaRecortada(pedacos, nome, tamanho, material) {
  const posicoes = [];
  const normais = [];
  const extras = [];
  const partes = [];
  const [a, b, c, n] = [0, 1, 2, 3].map(() => new THREE.Vector3());
  for (const p of pedacos) {
    if (!p.posicoes.length) continue;
    const vistos = new Map();
    const indices = [];
    const limite = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    for (let v = 0; v < p.posicoes.length / 3; v += 3) {
      a.fromArray(p.posicoes, v * 3);
      b.fromArray(p.posicoes, v * 3 + 3);
      c.fromArray(p.posicoes, v * 3 + 6);
      n.subVectors(c, b).cross(ponto.subVectors(a, b)).normalize();
      for (let k = v; k < v + 3; k++) {
        const pos = p.posicoes.slice(k * 3, k * 3 + 3);
        const ex = p.extra.slice(k * tamanho, (k + 1) * tamanho);
        const chave = [...pos, n.x, n.y, n.z, ...ex].map((q) => q.toFixed(4)).join();
        let i = vistos.get(chave);
        if (i === undefined) {
          i = posicoes.length / 3;
          vistos.set(chave, i);
          posicoes.push(...pos);
          normais.push(n.x, n.y, n.z);
          extras.push(...ex);
          for (let e = 0; e < 3; e++) {
            limite[e * 2] = Math.min(limite[e * 2], pos[e]);
            limite[e * 2 + 1] = Math.max(limite[e * 2 + 1], pos[e]);
          }
        }
        indices.push(i);
      }
    }
    partes.push({ indices: new Uint32Array(indices), limite });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normais, 3));
  g.setAttribute(nome, new THREE.Float32BufferAttribute(extras, tamanho));
  const lista = new THREE.BufferAttribute(new Uint32Array(partes.reduce((s, p) => s + p.indices.length, 0)), 1);
  lista.setUsage(THREE.DynamicDrawUsage);
  g.setIndex(lista);
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false; // o corte é feito aqui, com a curva do mundo
  mesh.userData.recortar = (recorte) => {
    let total = 0;
    for (const { indices, limite } of partes) {
      if (!recorte.aparece(...limite)) continue;
      lista.array.set(indices, total);
      total += indices.length;
    }
    g.setDrawRange(0, total);
    mesh.visible = total > 0;
    lista.updateRange.offset = 0;
    lista.updateRange.count = total;
    lista.needsUpdate = true;
  };
  return mesh;
}
