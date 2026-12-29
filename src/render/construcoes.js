// Casas, sobrados, torres, poços e bancas. Cada cidade, vila ou sítio é um desenho só.
import { applyRollingLogShader } from './rollingLog.js';
import { bola, caixa, cone, juntar, materialDeCores, peca, tubo } from './pecas.js';
import { CONSTRUCOES } from '../world/construcoes.js';
const THREE = globalThis.THREE;

// parede e telhado: cada casa usa uma cor da lista
export const ESTILOS = {
  campo: { parede: [0xe8dcc0, 0xdccfb2, 0xe6cfa6], telhado: [0xb5452f, 0xa63a34, 0x3f6ea5], madeira: 0x6b4423, base: 0x8b8f98, forma: 'duasAguas', altura: 1.7 },
  deserto: { parede: [0xd9ab6c, 0xcf9c5a, 0xe0b87c], telhado: [0xb9783e, 0x2f8f8a, 0xa8653a], madeira: 0x7a4a24, base: 0xa77b48, forma: 'plano', altura: 0.5 },
  floresta: { parede: [0x8a5a34, 0x7a4d2b, 0x94663c], telhado: [0x3d6b3a, 0x59472c, 0x2f5d44], madeira: 0x4a2f19, base: 0x5f6660, forma: 'duasAguas', altura: 1.9 },
  gelo: { parede: [0x7d8b9e, 0x8a7460, 0x6f7f94], telhado: [0xdce8f2, 0xcfdfec, 0xe6eef5], madeira: 0x4f3a2c, base: 0x5d6978, forma: 'duasAguas', altura: 2.3 },
  vulcao: { parede: [0x5d5052, 0x6b5a56, 0x524648], telhado: [0x8c2f24, 0x6e2a2a, 0xa1441f], madeira: 0x2e2322, base: 0x2f282a, forma: 'quatroAguas', altura: 1.6 }
};
const VIDRO = 0xfde68a;
const PEDRA = { campo: 0x868d8a, deserto: 0xc09a60, floresta: 0x6b7566, gelo: 0x8fa5bb, vulcao: 0x4c4044 };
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
  const portaEm = c.porta.x - c.x;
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

// Sede de guilda: um sobrado com estandartes da cor dela e um brasão sobre a porta
function sede(c, cor, brasao) {
  const f = c.fundo / 2 - FOLGA;
  const estandarte = (x) => [caixa(0x3f2a17, [0.9, 0.1, 0.12], [x, 4.1, f + 0.16]), caixa(cor, [0.76, 2.3, 0.06], [x, 2.95, f + 0.16]), caixa(0xfacc15, [0.76, 0.12, 0.08], [x, 1.9, f + 0.16])];
  const pecas = [...estandarte(-c.largura * 0.2), ...estandarte(c.largura * 0.2), caixa(0xfacc15, [1.5, 1.5, 0.1], [0, 3.3, f + 0.12]), caixa(cor, [1.3, 1.3, 0.12], [0, 3.3, f + 0.14])];
  for (const [medidas, x, y, giro, tinta] of brasao) pecas.push(caixa(tinta, medidas, [0, 0, 0], [0, 0, giro]));
  brasao.forEach(([, x, y], i) => pecas[pecas.length - brasao.length + i].geo.translate(x, 3.3 + y, f + 0.24));
  return [...moradia(c, 2), ...pecas];
}

const MODELOS = {
  guildaGuerreiros: (c) => sede(c, 0xb91c1c, [[[0.14, 1.1, 0.06], 0, 0, 0.75, 0xe2e8f0], [[0.14, 1.1, 0.06], 0, 0, -0.75, 0xe2e8f0]]),
  guildaMagos: (c) => sede(c, 0x6d28d9, [[[0.6, 0.6, 0.06], 0, 0, 0.785, 0x67e8f9], [[0.3, 0.3, 0.1], 0, 0, 0.785, 0xffffff]]),
  guildaLadroes: (c) => sede(c, 0x374151, [[[0.42, 0.42, 0.06], 0, 0.28, 0, 0xfacc15], [[0.14, 0.75, 0.06], 0, -0.2, 0, 0xfacc15], [[0.34, 0.14, 0.06], 0.14, -0.45, 0, 0xfacc15]]),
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
  },
  gruta(c) {
    const cor = PEDRA[c.bioma];
    const [l, f] = [c.largura, c.fundo / 2];
    return [
      bola(cor, 1, [l * 0.5, 3.1, f * 0.95], [0, 0.3, -0.2]),
      bola(cor, 1, [1.5, 2, 1.5], [-l * 0.36, 0.3, f * 0.45]),
      bola(cor, 1, [1.4, 1.7, 1.4], [l * 0.37, 0.3, f * 0.5]),
      caixa(cor, [3.2, 0.6, 1.4], [0, 2.35, f - 0.9]),
      caixa(0x0b0d12, [2, 2.1, 0.3], [0, 1.05, f - 0.2]),
      cone(cor, 0.3, 1.5, 5, [-1.25, 0.75, f - 0.1]),
      cone(cor, 0.35, 1.8, 5, [1.3, 0.9, f - 0.15])
    ];
  },
  masmorra(c) {
    const cor = PEDRA[c.bioma];
    const claro = new THREE.Color(cor).lerp(new THREE.Color(0xffffff), 0.18).getHex();
    const [l, p, f] = [c.largura - 0.6, c.fundo - 0.6, c.fundo / 2];
    return [
      caixa(cor, [l, 3.2, p], [0, 1.6, 0]),
      caixa(claro, [l + 0.4, 0.4, p + 0.4], [0, 3.3, 0]),
      caixa(cor, [l * 0.75, 0.9, p * 0.75], [0, 3.9, 0]),
      caixa(claro, [l * 0.5, 0.8, p * 0.5], [0, 4.7, 0]),
      caixa(claro, [2.6, 2.9, 0.3], [0, 1.45, f - 0.25]),
      caixa(0x0b0d12, [1.7, 2.2, 0.3], [0, 1.1, f - 0.15]),
      ...[-1, 1].flatMap((s) => [tubo(claro, 0.35, 0.4, 3, 8, [s * l * 0.38, 1.5, f - 0.2]), caixa(cor, [0.95, 0.25, 0.8], [s * l * 0.38, 3.05, f - 0.25])])
    ];
  },
  farol: (c) => [
    tubo(0xf1f5f9, 1.35, 1.75, 2.2, 10, [0, 1.1, 0]),
    tubo(0xdc2626, 1.15, 1.35, 1.6, 10, [0, 3, 0]),
    tubo(0xf1f5f9, 0.95, 1.15, 1.6, 10, [0, 4.6, 0]),
    tubo(0x334155, 1.35, 1.35, 0.2, 10, [0, 5.5, 0]),
    tubo(VIDRO, 0.7, 0.7, 0.9, 8, [0, 6, 0]),
    cone(0xdc2626, 1, 0.9, 8, [0, 6.9, 0]),
    caixa(0x6b4423, [0.95, 1.65, 0.5], [0, 0.83, c.fundo / 2 - 0.75])
  ],
  moinho(c) {
    const e = ESTILOS[c.bioma];
    const f = c.fundo / 2 - 0.55;
    const pas = [0.6, 2.17, 3.74, 5.31].flatMap((a) => [
      caixa(e.madeira, [0.14, 2.7, 0.1], [0, 1.35, 0], [0, 0, a]), caixa(0xf8fafc, [0.6, 1.9, 0.06], [0.32, 1.6, 0], [0, 0, a])
    ]);
    for (const p of pas) p.geo.translate(0, 4.4, f + 0.35);
    return [
      tubo(e.parede[0], 1.15, 1.75, 4.6, 8, [0, 2.3, 0]), cone(e.telhado[0], 1.5, 1.5, 8, [0, 5.3, 0]),
      caixa(e.madeira, [0.95, 1.65, 0.5], [0, 0.83, f - 0.1]), caixa(e.madeira, [0.4, 0.4, 0.8], [0, 4.4, f]), ...pas
    ];
  },
  arvore: () => [
    tubo(0x5b3a1e, 0.95, 1.6, 4.4, 8, [0, 2.2, 0]),
    ...[[-1.5, 0.9], [1.4, 1.1], [0.2, -1.5]].map(([x, z]) => caixa(0x5b3a1e, [1.3, 0.5, 0.6], [x, 0.2, z], [0, Math.atan2(-z, x), 0])),
    bola(0x2f7d3b, 2.6, [1, 0.62, 1], [0, 5.2, 0]), bola(0x3d9447, 1.7, [1, 0.7, 1], [-1.5, 4.5, 0.8]), bola(0x3d9447, 1.6, [1, 0.7, 1], [1.6, 4.7, 0.5]),
    cone(0xfde68a, 0.12, 0.3, 5, [-1.2, 3.4, 1.5]), cone(0xfde68a, 0.12, 0.3, 5, [1.1, 3.6, 1.6])
  ],
  ossada(c) {
    const osso = 0xe9e2cf;
    const costelas = [-1.8, -0.8, 0.2, 1.2].flatMap((x, i) => [-1, 1].flatMap((s) => [
      caixa(osso, [0.26, 2.3 - i * 0.25, 0.26], [x, 1.05, s * 1.25], [s * 0.18, 0, 0]), caixa(osso, [0.26, 0.26, 1.3], [x, 2.15 - i * 0.22, s * 0.55], [s * 0.3, 0, 0])
    ]));
    return [
      ...costelas, caixa(osso, [c.largura * 0.62, 0.36, 0.36], [0, 2.3, 0], [0, 0, -0.06]),
      caixa(osso, [1.9, 1.3, 1.6], [-3.4, 0.9, 0.2]), caixa(osso, [1.1, 0.5, 1.2], [-4.4, 0.45, 0.2]),
      caixa(0x3b3226, [0.5, 0.45, 0.1], [-3.3, 1.1, 1.02]), cone(osso, 0.25, 1.5, 5, [-3, 2, -0.4], [0, 0, -0.5]), cone(osso, 0.25, 1.5, 5, [-3, 2, 0.8], [0, 0, -0.5])
    ];
  },
  navio(c) {
    const l = c.largura - 0.8;
    const casco = telhado(0x6b4423, [l, 1.9, 3], [0, 0, 0], 1.12, 1.35);
    return [
      casco, caixa(0x8a5a34, [l * 0.98, 0.14, 3.3], [0, 1.95, 0]), caixa(0x59381d, [1.9, 1.2, 3], [l * 0.42, 2.5, 0]),
      caixa(0x59381d, [0.3, 4.6, 0.3], [-0.6, 4, 0], [0, 0, 0.14]), caixa(0xd6d3c4, [0.1, 2, 2.6], [-0.9, 4.6, 0], [0, 0, 0.14]),
      cone(0x59381d, 0.2, 2, 5, [-l * 0.6, 2.5, 0], [0, 0, 1.2]), caixa(0xdbe9f5, [l * 1.1, 0.35, 3.9], [0, 0.17, 0])
    ];
  },
  pedra: (c) => [caixa(PEDRA[c.bioma], [1, 2.6 + (c.variacao % 3) * 0.4, 0.75], [0, 1.4, 0], [0, (c.variacao % 5) * 0.25, 0.06]), caixa(0x67e8f9, [0.3, 0.5, 0.06], [0, 1.7, 0.44], [0, (c.variacao % 5) * 0.25, 0.06])],
  coluna(c) {
    const alto = 1.1 + (c.variacao % 4) * 0.65;
    return [caixa(PEDRA[c.bioma], [1.4, 0.3, 1.4], [0, 0.15, 0]), tubo(PEDRA[c.bioma], 0.45, 0.5, alto, 8, [0, 0.3 + alto / 2, 0]), caixa(PEDRA[c.bioma], [0.7, 0.4, 0.5], [0.75, 0.2, 0.6], [0, 0.6, 0])];
  },
  lapide: (c) => [caixa(0x9aa0a8, [0.95, 1.2, 0.25], [0, 0.6, -0.4], [0, 0, (c.variacao % 3 - 1) * 0.08]), caixa(0x7e848d, [0.5, 0.08, 0.06], [0, 0.85, -0.25]), caixa(0x5b4a35, [1, 0.16, 1.4], [0, 0.08, 0.4])],
  cristal: (c) => [[0, 0, 0.5, 2.8, 0], [0.55, 0.25, 0.32, 1.7, -0.35], [-0.5, 0.15, 0.36, 1.9, 0.35]].map(([x, z, raio, a, giro], i) =>
    cone([0x7dd3fc, 0xa5b4fc, 0xbae6fd][(i + c.variacao) % 3], raio, a, 5, [x, a / 2, z], [0, 0, giro])),
  altar: () => [
    caixa(0x1c1720, [2, 0.35, 2], [0, 0.17, 0]), caixa(0x2b2330, [1.5, 0.9, 1.1], [0, 0.75, 0]), caixa(0x1c1720, [1.8, 0.2, 1.4], [0, 1.25, 0]),
    cone(0xf97316, 0.4, 1, 5, [0, 1.8, 0]), cone(0xfde047, 0.22, 0.6, 5, [0, 1.65, 0.22])
  ]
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
