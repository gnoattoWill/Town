// Casas, sobrados, torres, poços e bancas. Cada cidade, vila ou sítio é um desenho só.
import { applyRollingLogShader } from './rollingLog.js';
import { caixa, juntar, materialDeCores, peca, tubo } from './pecas.js';
import { CONSTRUCOES } from '../world/construcoes.js';
const THREE = globalThis.THREE;

// parede e telhado: cada casa usa uma cor da lista
const ESTILOS = {
  campo: { parede: [0xe8dcc0, 0xdccfb2, 0xe6cfa6], telhado: [0xb5452f, 0xa63a34, 0x3f6ea5], madeira: 0x6b4423, base: 0x8b8f98, forma: 'duasAguas', altura: 1.7 },
  deserto: { parede: [0xd9ab6c, 0xcf9c5a, 0xe0b87c], telhado: [0xb9783e, 0x2f8f8a, 0xa8653a], madeira: 0x7a4a24, base: 0xa77b48, forma: 'plano', altura: 0.5 },
  floresta: { parede: [0x8a5a34, 0x7a4d2b, 0x94663c], telhado: [0x3d6b3a, 0x59472c, 0x2f5d44], madeira: 0x4a2f19, base: 0x5f6660, forma: 'duasAguas', altura: 1.9 },
  gelo: { parede: [0x7d8b9e, 0x8a7460, 0x6f7f94], telhado: [0xdce8f2, 0xcfdfec, 0xe6eef5], madeira: 0x4f3a2c, base: 0x5d6978, forma: 'duasAguas', altura: 2.3 },
  vulcao: { parede: [0x5d5052, 0x6b5a56, 0x524648], telhado: [0x8c2f24, 0x6e2a2a, 0xa1441f], madeira: 0x2e2322, base: 0x2f282a, forma: 'quatroAguas', altura: 1.6 }
};
const VIDRO = 0xfde68a;
const FOLGA = 0.4; // entre a parede e a borda do bloco

// Caixa com o topo apertado em x, em z ou nos dois
function telhado(cor, [l, a, p], [x, y, z], apertaX, apertaZ) {
  const geo = new THREE.BoxGeometry(l, a, p);
  const v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) {
    if (v.getY(i) > 0) v.setXYZ(i, v.getX(i) * apertaX, v.getY(i), v.getZ(i) * apertaZ);
  }
  return peca(geo, cor, [x, y + a / 2, z]);
}

function cobertura(e, cor, l, p, y, variacao) {
  const [beiral, a] = [0.5, e.altura];
  if (e.forma === 'plano') {
    const pecas = [caixa(cor, [l + 0.16, a, p + 0.16], [0, y + a / 2, 0]), caixa(e.base, [l - 0.4, 0.06, p - 0.4], [0, y + a + 0.03, 0])];
    if (variacao % 3 === 0) pecas.push(peca(new THREE.SphereGeometry(Math.min(l, p) * 0.33, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), 0xe9d2a4, [0, y + a, 0]));
    return pecas;
  }
  if (e.forma === 'quatroAguas') return [telhado(cor, [l + beiral, a, p + beiral], [0, y, 0], 0.35, 0.05)];
  // A cumeeira vai de lado a lado ou da frente ao fundo
  const deLado = variacao % 2 === 0 || l > p * 1.2;
  return [telhado(cor, [l + beiral, a, p + beiral], [0, y, 0], deLado ? 1 : 0, deLado ? 0 : 1)];
}

const janela = (e, x, y, z) => [caixa(e.madeira, [0.78, 0.82, 0.08], [x, y, z]), caixa(VIDRO, [0.56, 0.6, 0.12], [x, y, z])];

function moradia(c, andares) {
  const e = ESTILOS[c.bioma];
  const [l, p] = [c.largura - FOLGA * 2, c.fundo - FOLGA * 2];
  const alto = 2.1 * andares + 0.3;
  const frente = p / 2;
  const cor = (lista) => lista[c.variacao % lista.length];
  const telha = e.telhado[Math.floor(c.variacao / 2) % e.telhado.length];
  const portaEm = andares > 1 ? 0 : (c.variacao % 2 ? 1 : -1) * l * 0.2;
  const pecas = [
    caixa(e.base, [l + 0.14, 0.35, p + 0.14], [0, 0.17, 0]),
    caixa(cor(e.parede), [l, alto, p], [0, alto / 2, 0]),
    caixa(e.madeira, [0.95, 1.65, 0.1], [portaEm, 0.83, frente + 0.03]),
    caixa(telha, [1.3, 0.12, 0.55], [portaEm, 1.85, frente + 0.25]),
    ...cobertura(e, telha, l, p, alto, c.variacao)
  ];
  if (andares > 1) {
    pecas.push(caixa(e.madeira, [l + 0.1, 0.16, p + 0.1], [0, 2.3, 0]));
    for (const x of [-l * 0.32, 0, l * 0.32]) pecas.push(...janela(e, x, 3.35, frente + 0.03));
    for (const x of [-l * 0.32, l * 0.32]) pecas.push(...janela(e, x, 1.25, frente + 0.03));
  } else {
    pecas.push(...janela(e, -portaEm * 1.35, 1.35, frente + 0.03));
  }
  if (e.forma !== 'plano' && c.variacao % 3 !== 1) pecas.push(caixa(e.base, [0.5, 1.7, 0.5], [l * 0.3, alto + 0.9, -p * 0.22]));
  return pecas;
}

const MODELOS = {
  casa: (c) => moradia(c, 1),
  sobrado: (c) => moradia(c, 2),
  torre(c) {
    const e = ESTILOS[c.bioma];
    const l = c.largura - 1.2;
    const pecas = [
      caixa(e.base, [l + 0.5, 0.6, l + 0.5], [0, 0.3, 0]),
      caixa(0x9aa0a8, [l, 5, l], [0, 2.5, 0]),
      caixa(0x7e848d, [l + 0.5, 0.7, l + 0.5], [0, 5.2, 0]),
      caixa(e.madeira, [0.9, 1.6, 0.1], [0, 0.95, l / 2 + 0.03]),
      ...janela(e, 0, 3.6, l / 2 + 0.03)
    ];
    pecas.push(telhado(e.telhado[0], [l + 0.7, 1.9, l + 0.7], [0, 5.5, 0], 0, 0));
    return pecas;
  },
  poco(c) {
    const e = ESTILOS[c.bioma];
    return [
      tubo(0x8b8f98, 0.8, 0.88, 0.75, 8, [0, 0.38, 0]),
      tubo(0x38b2f0, 0.6, 0.6, 0.06, 8, [0, 0.76, 0]),
      caixa(e.madeira, [0.14, 1.9, 0.14], [-0.75, 0.95, 0]),
      caixa(e.madeira, [0.14, 1.9, 0.14], [0.75, 0.95, 0]),
      telhado(e.telhado[0], [2.1, 0.7, 1.5], [0, 1.85, 0], 1, 0)
    ];
  },
  banca(c) {
    const e = ESTILOS[c.bioma];
    const pano = [0xdc2626, 0x2563eb, 0xf59e0b, 0x15803d][c.variacao % 4];
    const faixas = [-2, -1, 0, 1, 2].map((i) => caixa(i % 2 ? 0xf8fafc : pano, [0.42, 0.1, 1.6], [i * 0.42, 1.95, 0], [0.22, 0, 0]));
    const postes = [[-0.95, -0.6], [0.95, -0.6], [-0.95, 0.6], [0.95, 0.6]].map(([x, z]) => caixa(e.madeira, [0.12, 1.9, 0.12], [x, 0.95, z]));
    const frutas = [-0.6, -0.2, 0.2, 0.6].map((x, i) => caixa([0xef4444, 0xfacc15, 0x65a30d, 0xf97316][i], [0.3, 0.2, 0.4], [x, 0.98, 0.25]));
    return [...faixas, ...postes, caixa(e.madeira, [2, 0.85, 0.8], [0, 0.43, 0.2]), ...frutas];
  }
};

// Devolve { grupo, recortar(recorte, px, pz) }
const ALCANCE_SOMBRA = 30;
export function criarConstrucoes() {
  const grupo = new THREE.Group();
  const material = applyRollingLogShader(materialDeCores(), { abreParaOGrupo: true });
  const lugares = CONSTRUCOES.map(({ construcoes }) => {
    const limite = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    const pecas = construcoes.flatMap((c) => {
      const [mx, mz] = [c.largura / 2 + 1, c.fundo / 2 + 1];
      [c.x - mx, c.y, c.z - mz, c.x + mx, c.y + 7.6, c.z + mz].forEach((v, i) => {
        const e = (i % 3) * 2;
        limite[e] = Math.min(limite[e], v);
        limite[e + 1] = Math.max(limite[e + 1], v);
      });
      const prontas = MODELOS[c.tipo](c);
      for (const p of prontas) p.geo.translate(c.x, c.y, c.z);
      return prontas;
    });
    const mesh = new THREE.Mesh(juntar(pecas), material);
    mesh.frustumCulled = false; // o corte é feito aqui, com a curva do mundo
    grupo.add(mesh);
    return { mesh, limite };
  });
  return {
    grupo,
    recortar(recorte, px, pz) {
      for (const { mesh, limite: l } of lugares) {
        mesh.visible = recorte.aparece(...l);
        mesh.castShadow = Math.hypot(Math.max(l[0] - px, 0, px - l[1]), Math.max(l[4] - pz, 0, pz - l[5])) < ALCANCE_SOMBRA;
      }
    }
  };
}
