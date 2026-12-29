// Desenho e movimento dos inimigos. Todos olham para +z. Os dados de batalha ficam em src/data/inimigos.js.
import { bola, caixa, cone, juntar, peca, tubo, materialDeCores } from './pecas.js';
import { applyRollingLogShader } from './rollingLog.js';
const THREE = globalThis.THREE;

const PRETO = 0x0f172a;
const olhos = (cor, x, y, z, t = 0.1) => [caixa(cor, [t, t * 1.3, 0.05], [-x, y, z]), caixa(cor, [t, t * 1.3, 0.05], [x, y, z])];
const dosDoisLados = (f) => [...f(-1), ...f(1)];

// altura: onde ficam a barra de vida e o indicador. jeito: como se mexe parado. asas: peça que bate.
export const MODELOS_DE_MOB = {
  slime: {
    altura: 1,
    jeito: 'pula',
    pecas: (cor) => [
      peca(new THREE.SphereGeometry(0.62, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.68).scale(1.15, 0.92, 1.05), cor, [0, 0.28, 0]),
      tubo(cor, 0.7, 0.72, 0.26, 10, [0, 0.13, 0]),
      caixa(PRETO, [0.11, 0.18, 0.08], [-0.2, 0.45, 0.6]),
      caixa(PRETO, [0.11, 0.18, 0.08], [0.2, 0.45, 0.6])
    ]
  },
  javali: {
    altura: 1.05,
    jeito: 'anda',
    pecas: () => [
      caixa(0x7a4a2b, [0.78, 0.66, 1.15], [0, 0.62, -0.1]),
      caixa(0x4a2c1a, [0.3, 0.2, 1.1], [0, 1.02, -0.12]),
      caixa(0x8a5633, [0.6, 0.54, 0.48], [0, 0.64, 0.62]),
      caixa(0xd08a72, [0.32, 0.24, 0.16], [0, 0.54, 0.92]),
      ...olhos(PRETO, 0.18, 0.76, 0.87, 0.08),
      ...dosDoisLados((s) => [
        cone(0xf5efdc, 0.07, 0.34, 4, [s * 0.25, 0.6, 0.94], [0.3, 0, 0]),
        cone(0x4a2c1a, 0.12, 0.24, 4, [s * 0.24, 1, 0.55]),
        caixa(0x4a2c1a, [0.2, 0.32, 0.22], [s * 0.26, 0.16, 0.3]),
        caixa(0x4a2c1a, [0.2, 0.32, 0.22], [s * 0.26, 0.16, -0.48])
      ])
    ]
  },
  escorpiao: {
    altura: 1.4,
    jeito: 'anda',
    pecas: () => [
      bola(0xd99a1c, 0.5, [1, 0.5, 1.15], [0, 0.36, 0]),
      caixa(0xb87a12, [0.52, 0.24, 0.3], [0, 0.4, 0.5]),
      ...olhos(PRETO, 0.13, 0.48, 0.66, 0.08),
      caixa(0xd99a1c, [0.3, 0.28, 0.34], [0, 0.55, -0.62], [0.5, 0, 0]),
      caixa(0xe3a92c, [0.27, 0.34, 0.26], [0, 0.84, -0.8]),
      caixa(0xd99a1c, [0.24, 0.32, 0.24], [0, 1.14, -0.72], [-0.5, 0, 0]),
      caixa(0xe3a92c, [0.22, 0.24, 0.32], [0, 1.32, -0.48]),
      cone(0x7c2d12, 0.13, 0.42, 5, [0, 1.24, -0.2], [2.3, 0, 0]),
      ...dosDoisLados((s) => [
        caixa(0xb87a12, [0.14, 0.14, 0.5], [s * 0.5, 0.34, 0.56], [0, s * 0.5, 0]),
        caixa(0xe3a92c, [0.32, 0.24, 0.3], [s * 0.62, 0.36, 0.84]),
        cone(0xe3a92c, 0.09, 0.32, 4, [s * 0.52, 0.36, 1.1], [1.57, 0, 0]),
        cone(0xe3a92c, 0.09, 0.32, 4, [s * 0.74, 0.36, 1.1], [1.57, 0, 0]),
        ...[-0.32, 0, 0.3].map((z) => caixa(0x9a640e, [0.5, 0.09, 0.1], [s * 0.6, 0.2, z], [0, 0, s * -0.5]))
      ])
    ]
  },
  cacto: {
    altura: 1.7,
    jeito: 'anda',
    pecas: () => [
      tubo(0x4d8a1f, 0.4, 0.46, 1.25, 7, [0, 0.86, 0]),
      bola(0x5c9c28, 0.4, [1, 0.6, 1], [0, 1.48, 0]),
      bola(0xf472b6, 0.17, [1, 0.8, 1], [0.08, 1.78, 0]),
      ...olhos(PRETO, 0.16, 1.18, 0.41, 0.11),
      caixa(PRETO, [0.26, 0.07, 0.05], [0, 0.92, 0.43]),
      ...dosDoisLados((s) => [
        tubo(0x5c9c28, 0.14, 0.15, 0.4, 6, [s * 0.55, 0.88 + s * 0.08, 0], [0, 0, 1.57]),
        tubo(0x5c9c28, 0.13, 0.15, 0.5, 6, [s * 0.72, 1.1 + s * 0.08, 0]),
        caixa(0x3a6b16, [0.24, 0.24, 0.34], [s * 0.2, 0.12, 0.05]),
        cone(0xf7f3d0, 0.04, 0.16, 4, [s * 0.3, 0.6, 0.4], [1.4, 0, 0]),
        cone(0xf7f3d0, 0.04, 0.16, 4, [s * 0.32, 1.42, 0.3], [1.1, 0, 0])
      ])
    ]
  },
  lobo: {
    altura: 1.35,
    jeito: 'anda',
    pecas: () => [
      caixa(0x64707f, [0.5, 0.5, 1.05], [0, 0.72, -0.18]),
      caixa(0x8794a4, [0.62, 0.62, 0.44], [0, 0.82, 0.26]),
      caixa(0x7a8797, [0.46, 0.44, 0.42], [0, 1.08, 0.62]),
      caixa(0xc3ccd6, [0.24, 0.2, 0.32], [0, 0.98, 0.94]),
      caixa(PRETO, [0.12, 0.1, 0.06], [0, 1.05, 1.11]),
      ...olhos(0xfacc15, 0.14, 1.16, 0.84, 0.08),
      caixa(0x56616f, [0.17, 0.17, 0.62], [0, 0.98, -0.92], [0.6, 0, 0]),
      ...dosDoisLados((s) => [
        cone(0x4b5563, 0.13, 0.32, 4, [s * 0.16, 1.42, 0.56]),
        caixa(0x56616f, [0.17, 0.52, 0.19], [s * 0.2, 0.26, 0.24]),
        caixa(0x56616f, [0.17, 0.52, 0.19], [s * 0.18, 0.26, -0.56])
      ])
    ]
  },
  cogumelo: {
    altura: 1.4,
    jeito: 'pula',
    pecas: () => [
      tubo(0xf0e2c4, 0.32, 0.42, 0.72, 7, [0, 0.42, 0]),
      cone(0xb91c3c, 0.92, 0.72, 8, [0, 1.06, 0]),
      tubo(0xd9c49c, 0.88, 0.5, 0.12, 8, [0, 0.68, 0]),
      ...olhos(PRETO, 0.15, 0.48, 0.38, 0.1),
      ...[[0.42, 0.98, 0.42], [-0.45, 1, 0.34], [0, 1.2, 0.36], [0.5, 1, -0.3], [-0.4, 1.02, -0.4]].map((p) =>
        bola(0xfff4e0, 0.13, [1, 0.8, 1], p)
      ),
      ...dosDoisLados((s) => [caixa(0xd9c49c, [0.24, 0.16, 0.34], [s * 0.2, 0.08, 0.1])])
    ]
  },
  pinguim: {
    altura: 1.35,
    jeito: 'anda',
    pecas: () => [
      bola(0x1e2f4d, 0.5, [0.95, 1.25, 0.9], [0, 0.72, 0]),
      bola(0xf1f5f9, 0.42, [0.85, 1.2, 0.6], [0, 0.66, 0.24]),
      bola(0x1e2f4d, 0.33, [1, 0.95, 1], [0, 1.28, 0.06]),
      cone(0xf59e0b, 0.12, 0.34, 4, [0, 1.24, 0.5], [1.57, 0, 0]),
      ...olhos(0xffffff, 0.13, 1.36, 0.34, 0.1),
      ...olhos(PRETO, 0.13, 1.35, 0.37, 0.06),
      cone(0xfacc15, 0.08, 0.34, 4, [0, 1.66, -0.02], [-0.5, 0, 0]),
      ...dosDoisLados((s) => [
        caixa(0x16233b, [0.12, 0.66, 0.32], [s * 0.54, 0.76, 0], [0, 0, s * 0.35]),
        caixa(0xf59e0b, [0.26, 0.1, 0.4], [s * 0.2, 0.05, 0.16])
      ])
    ]
  },
  golem: {
    altura: 1.85,
    jeito: 'anda',
    pecas: () => [
      caixa(0x6fa8cf, [1.05, 0.8, 0.72], [0, 1.02, 0]),
      caixa(0x93c4e2, [0.8, 0.26, 0.6], [0, 1.5, 0]),
      caixa(0x82b8da, [0.52, 0.46, 0.5], [0, 1.72, 0.12]),
      ...olhos(0x0b4f8a, 0.13, 1.76, 0.38, 0.1),
      caixa(0x5a92bb, [0.6, 0.24, 0.56], [0, 0.56, 0]),
      cone(0xc5e3f3, 0.15, 0.5, 4, [-0.36, 1.86, -0.14], [-0.2, 0, 0.3]),
      cone(0xc5e3f3, 0.13, 0.42, 4, [0.38, 1.82, -0.14], [-0.2, 0, -0.35]),
      ...dosDoisLados((s) => [
        caixa(0x82b8da, [0.36, 0.4, 0.42], [s * 0.72, 1.3, 0]),
        caixa(0x5a92bb, [0.3, 0.5, 0.34], [s * 0.78, 0.88, 0.06]),
        caixa(0x93c4e2, [0.44, 0.36, 0.46], [s * 0.8, 0.5, 0.1]),
        caixa(0x5a92bb, [0.38, 0.48, 0.46], [s * 0.3, 0.24, 0])
      ])
    ]
  },
  morcego: {
    altura: 1.75,
    jeito: 'voa',
    pecas: () => [
      bola(0x3b2029, 0.36, [1, 1.05, 0.95], [0, 0.62, 0]),
      bola(0xf97316, 0.24, [0.9, 1, 0.5], [0, 0.54, 0.22]),
      ...olhos(0xfde047, 0.14, 0.76, 0.32, 0.11),
      ...dosDoisLados((s) => [
        cone(0x3b2029, 0.13, 0.42, 4, [s * 0.2, 1.08, 0], [0, 0, s * -0.25]),
        cone(0xfff7ed, 0.04, 0.14, 4, [s * 0.08, 0.5, 0.36], [3.14, 0, 0])
      ])
    ],
    // Em V: achatar e inverter a altura faz a asa bater
    asas: () => dosDoisLados((s) => [
      caixa(0x5a2a30, [0.62, 0.06, 0.5], [s * 0.55, 0.14, 0], [0, 0, s * 0.42]),
      caixa(0xc2410c, [0.5, 0.05, 0.36], [s * 1.02, 0.36, -0.04], [0, 0, s * 0.5])
    ])
  },
  caranguejo: {
    altura: 1.1,
    jeito: 'anda',
    pecas: () => [
      bola(0x40282b, 0.66, [1.15, 0.6, 0.9], [0, 0.5, 0]),
      caixa(0xf97316, [0.8, 0.06, 0.1], [0, 0.86, 0.1], [0, 0.3, 0]),
      caixa(0xfbbf24, [0.5, 0.06, 0.09], [0.1, 0.85, -0.16], [0, -0.5, 0]),
      caixa(0xea580c, [0.7, 0.07, 0.06], [0, 0.4, 0.58]),
      ...dosDoisLados((s) => [
        caixa(0x40282b, [0.08, 0.3, 0.08], [s * 0.2, 0.92, 0.42]),
        caixa(0xfde047, [0.16, 0.16, 0.14], [s * 0.2, 1.1, 0.44]),
        caixa(0x5b3236, [0.2, 0.2, 0.42], [s * 0.78, 0.5, 0.42], [0, s * 0.5, 0]),
        caixa(0xc2410c, [0.42, 0.36, 0.34], [s * 0.86, 0.56, 0.76]),
        cone(0xea580c, 0.13, 0.4, 4, [s * 0.74, 0.62, 1.08], [1.57, 0, 0]),
        cone(0xea580c, 0.13, 0.4, 4, [s * 1, 0.62, 1.08], [1.57, 0, 0]),
        ...[-0.34, -0.06, 0.2].map((z) => caixa(0x5b3236, [0.52, 0.12, 0.13], [s * 0.82, 0.22, z], [0, 0, s * -0.55]))
      ])
    ]
  }
};

// O material e as geometrias são os mesmos para todas as cópias, e ficam na memória o jogo todo.
let material = null;
const geometrias = new Map();
function geometriaDe(chave, pecas) {
  if (!geometrias.has(chave)) geometrias.set(chave, juntar(pecas()));
  return geometrias.get(chave);
}

export const alturaDoMob = (tpl) => MODELOS_DE_MOB[tpl.modelo].altura;

// noMapa: com a curvatura do mundo e o indicador amarelo em cima.
export function criarMob(tpl, noMapa) {
  const modelo = MODELOS_DE_MOB[tpl.modelo];
  material ??= applyRollingLogShader(materialDeCores());
  const parte = (chave, pecas) => {
    const m = new THREE.Mesh(geometriaDe(chave, pecas), material);
    m.castShadow = true;
    m.userData.compartilhado = true;
    return m;
  };
  const grupo = new THREE.Group();
  const corpo = new THREE.Group();
  corpo.name = 'Corpo';
  corpo.add(parte(`${tpl.modelo}-${tpl.color ?? ''}`, () => modelo.pecas(tpl.color)));
  if (modelo.asas) {
    const asas = parte(`${tpl.modelo}-asas`, modelo.asas);
    asas.name = 'Asas';
    asas.position.y = 0.66;
    corpo.add(asas);
  }
  grupo.add(corpo);
  if (noMapa) {
    const ind = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      applyRollingLogShader(new THREE.MeshBasicMaterial({ color: 0xfacc15 }))
    );
    ind.name = 'Indicator';
    grupo.add(ind);
  }
  return grupo;
}

// Movimento de quem está parado ou perseguindo. t em segundos.
export function animarMob(mesh, tpl, t) {
  const corpo = mesh.children[0];
  const { jeito } = MODELOS_DE_MOB[tpl.modelo];
  if (jeito === 'pula') {
    const pulo = Math.max(0, Math.sin(t * 4.2));
    const sy = 0.9 + pulo * 0.22;
    corpo.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    corpo.position.y = pulo * 0.22;
  } else if (jeito === 'voa') {
    corpo.position.y = 0.45 + Math.sin(t * 3) * 0.12;
    corpo.children[1].scale.y = Math.sin(t * 13);
  } else {
    corpo.rotation.z = Math.sin(t * 5) * 0.05;
    corpo.position.y = Math.abs(Math.sin(t * 5)) * 0.06;
  }
}
