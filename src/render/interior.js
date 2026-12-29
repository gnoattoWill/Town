// Desenha o lado de dentro de uma casa, caverna ou masmorra. Só existe enquanto o grupo está nela.
import { applyRollingLogShader } from './rollingLog.js';
import { bola, caixa, cone, juntar, materialDeCores, tubo } from './pecas.js';
import { ESTILOS } from './construcoes.js';
import { CELULA, pontoDaPlanta } from '../data/lugares.js';
import { MOVEIS } from '../world/interiores.js';
const THREE = globalThis.THREE;

const C = CELULA;
// piso: duas cores em xadrez. topo: o alto da parede, escuro para o recinto se destacar
const ROCHAS = {
  campo: { piso: [0x7d7f6e, 0x75776a], parede: 0x676c66, topo: 0x3f4742 },
  floresta: { piso: [0x6d6752, 0x655f4c], parede: 0x57563f, topo: 0x34392a },
  deserto: { piso: [0xb08d5c, 0xa68453], parede: 0x94723f, topo: 0x5e4728 },
  gelo: { piso: [0x9fb7cc, 0x95aec4], parede: 0x7894b0, topo: 0x4a627c },
  vulcao: { piso: [0x5e4b49, 0x564442], parede: 0x4a3836, topo: 0x2a1f20 }
};
const PEDRAS = {
  floresta: { piso: [0x73786f, 0x696e66], parede: 0x5c645c, topo: 0x353b36 },
  deserto: { piso: [0xc2a06a, 0xb6945f], parede: 0xa8834e, topo: 0x66502f },
  vulcao: { piso: [0x5c5156, 0x53484d], parede: 0x4a3f45, topo: 0x2a2327 }
};
const BRILHO_DO_CRISTAL = { campo: 0x5eead4, floresta: 0x86efac, deserto: 0xfcd34d, gelo: 0x7dd3fc, vulcao: 0xfb7185 };

function coresDe({ ambiente, bioma, variacao }) {
  if (ambiente === 'caverna') return ROCHAS[bioma];
  if (ambiente === 'masmorra') return PEDRAS[bioma];
  const e = ESTILOS[bioma];
  return { piso: [0x9a6a3e, 0x8f6138], parede: e.parede[variacao % e.parede.length], topo: e.madeira };
}

// Cada móvel recebe largura e fundo em unidades e devolve peças em volta do próprio centro. Os claros brilham no escuro.
const MADEIRA = 0x7a4f2b;
const CLARA = 0x9c6b3f;
const DESENHOS = {
  cama: (l, p) => (p >= l
    ? [caixa(MADEIRA, [l * 0.72, 0.45, p * 0.9], [0, 0.22, 0]), caixa(0xf1f5f9, [l * 0.66, 0.25, p * 0.84], [0, 0.55, 0]), caixa(0x3b6ea5, [l * 0.7, 0.28, p * 0.55], [0, 0.57, p * 0.16]), caixa(0xffffff, [l * 0.5, 0.2, 0.55], [0, 0.75, -p * 0.32]), caixa(MADEIRA, [l * 0.74, 1.2, 0.14], [0, 0.6, -p * 0.45])]
    : [caixa(MADEIRA, [l * 0.9, 0.45, p * 0.72], [0, 0.22, 0]), caixa(0xf1f5f9, [l * 0.84, 0.25, p * 0.66], [0, 0.55, 0]), caixa(0xa63a34, [l * 0.55, 0.28, p * 0.7], [-l * 0.16, 0.57, 0]), caixa(0xffffff, [0.55, 0.2, p * 0.5], [l * 0.32, 0.75, 0]), caixa(MADEIRA, [0.14, 1.2, p * 0.74], [l * 0.45, 0.6, 0])]),
  mesa: (l, p) => [caixa(CLARA, [l * 0.86, 0.14, p * 0.86], [0, 0.95, 0]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => caixa(MADEIRA, [0.16, 0.9, 0.16], [a * l * 0.36, 0.45, b * p * 0.36])), tubo(0xf8fafc, 0.24, 0.2, 0.08, 8, [0.2, 1.06, 0.1]), caixa(0xf59e0b, [0.35, 0.18, 0.2], [-0.35, 1.1, -0.15])],
  cadeira: () => [caixa(CLARA, [0.75, 0.12, 0.75], [0, 0.55, 0]), caixa(MADEIRA, [0.6, 0.5, 0.6], [0, 0.27, 0]), caixa(CLARA, [0.75, 0.8, 0.12], [0, 0.95, -0.34])],
  lareira: (l) => [caixa(0x6b7280, [l * 0.9, 1.7, 1.1], [0, 0.85, -0.5]), caixa(0x4b5563, [l * 0.6, 1.6, 0.8], [0, 2.4, -0.65]), caixa(0x111827, [l * 0.55, 0.95, 0.1], [0, 0.5, 0.06]), caixa(MADEIRA, [l * 0.96, 0.16, 1.25], [0, 1.75, -0.45])],
  estante: (l) => [caixa(MADEIRA, [l * 0.94, 2.1, 0.7], [0, 1.05, -0.7]), ...[0.45, 1.05, 1.65].flatMap((y, k) => Array.from({ length: Math.floor(l / 0.42) }, (_, i) =>
    caixa([0xdc2626, 0x2563eb, 0x15803d, 0xf59e0b, 0x7c3aed][(i + k * 2) % 5], [0.26, 0.4, 0.12], [-l / 2 + 0.35 + i * 0.42, y, -0.32])))],
  barril: () => [tubo(CLARA, 0.5, 0.5, 1.2, 8, [-0.35, 0.6, -0.3]), tubo(0x4b5563, 0.53, 0.53, 0.12, 8, [-0.35, 0.85, -0.3]), tubo(CLARA, 0.42, 0.42, 0.95, 8, [0.5, 0.48, 0.25]), tubo(0x4b5563, 0.45, 0.45, 0.1, 8, [0.5, 0.65, 0.25])],
  vaso: () => [tubo(0xb45309, 0.42, 0.3, 0.6, 8, [0, 0.3, 0]), bola(0x3f9142, 0.55, [1, 1.1, 1], [0, 1.05, 0])],
  fogao: () => [caixa(0x4b5563, [1.7, 1, 1.2], [0, 0.5, -0.4]), tubo(0x1f2937, 0.5, 0.42, 0.55, 8, [0, 1.25, -0.4]), tubo(0x84cc16, 0.42, 0.42, 0.05, 8, [0, 1.52, -0.4]), caixa(0x374151, [0.3, 1.7, 0.3], [0.6, 1.8, -0.8])],
  armas: (l) => [caixa(MADEIRA, [l * 0.92, 0.16, 0.2], [0, 1.9, -0.95]), caixa(MADEIRA, [l * 0.92, 0.16, 0.2], [0, 0.7, -0.95]), ...Array.from({ length: Math.floor(l / 0.75) }, (_, i) => {
    const x = -l / 2 + 0.5 + i * 0.75;
    return i % 2 ? [caixa(CLARA, [0.1, 2.1, 0.1], [x, 1.15, -0.78]), caixa(0xcbd5e1, [0.5, 0.42, 0.08], [x + 0.18, 1.95, -0.78])] : [caixa(0xe2e8f0, [0.16, 1.5, 0.06], [x, 1.5, -0.78]), caixa(0xf59e0b, [0.46, 0.1, 0.1], [x, 0.78, -0.78]), caixa(MADEIRA, [0.1, 0.35, 0.1], [x, 0.58, -0.78])];
  }).flat()],
  boneco: () => [tubo(MADEIRA, 0.1, 0.1, 1.2, 6, [0, 0.6, 0]), caixa(0xd6b36a, [0.7, 0.9, 0.45], [0, 1.3, 0]), caixa(MADEIRA, [1.5, 0.12, 0.12], [0, 1.5, 0]), bola(0xd6b36a, 0.3, [1, 1, 1], [0, 2, 0]), caixa(0xdc2626, [0.3, 0.3, 0.05], [0, 1.3, 0.25])],
  moedas: () => [bola(0xfacc15, 0.75, [1, 0.45, 0.85], [0, 0.15, 0]), bola(0xeab308, 0.4, [1, 0.5, 1], [0.6, 0.1, 0.4]), caixa(0x22d3ee, [0.18, 0.18, 0.18], [0.2, 0.5, 0.25], [0.5, 0.5, 0]), caixa(0xef4444, [0.16, 0.16, 0.16], [-0.35, 0.42, 0.3], [0.3, 0.8, 0])],
  rocha: (l, p, cores) => [bola(cores.parede, 0.85, [1, 0.8, 0.9], [-0.15, 0.4, 0]), cone(cores.parede, 0.4, 1.7, 5, [0.55, 0.85, -0.35]), bola(cores.parede, 0.4, [1, 0.8, 1], [0.6, 0.2, 0.5])],
  coluna: (l, p, cores) => [caixa(cores.topo, [1.5, 0.3, 1.5], [0, 0.15, 0]), tubo(cores.parede, 0.5, 0.55, 2.3, 8, [0, 1.4, 0]), caixa(cores.topo, [1.4, 0.28, 1.4], [0, 2.65, 0])],
  tocha: (l, p, cores) => [caixa(cores.topo, [0.8, 0.2, 0.8], [0, 0.1, 0]), tubo(0x4b5563, 0.1, 0.14, 1.3, 6, [0, 0.75, 0]), tubo(0x374151, 0.42, 0.22, 0.35, 8, [0, 1.5, 0])]
};
const BRILHANTES = {
  lareira: () => [cone(0xf97316, 0.35, 0.7, 5, [0, 0.4, 0.15]), cone(0xfde047, 0.2, 0.42, 5, [0.05, 0.3, 0.3])],
  tocha: () => [cone(0xf97316, 0.32, 0.8, 5, [0, 2, 0]), cone(0xfde047, 0.19, 0.5, 5, [0, 1.88, 0.16])],
  cristal: (l, p, bioma) => [[0, 0, 0.42, 1.9, 0], [0.5, 0.2, 0.28, 1.2, -0.35], [-0.48, 0.1, 0.3, 1.35, 0.35], [0.1, 0.55, 0.2, 0.8, 0]].map(([x, z, r, a, giro]) =>
    cone(BRILHO_DO_CRISTAL[bioma], r, a, 5, [x, a / 2, z], [0, 0, giro])),
  agua: (l, p) => [caixa(0x2f8fd0, [l, 0.06, p], [0, 0.04, 0])],
  lava: (l, p) => [caixa(0xf2701d, [l, 0.06, p], [0, 0.04, 0]), caixa(0xfbbf24, [l * 0.4, 0.07, p * 0.25], [l * 0.1, 0.05, p * 0.1])]
};

// Devolve um grupo pronto para a cena; quem chama usa descartar() ao sair.
export function criarInterior(interior) {
  const { planta, bioma, ambiente } = interior;
  const cores = coresDe(interior);
  const [fixas, altas, claras] = [[], [], []];
  const letraEm = (i, j) => planta[j]?.[i] ?? '#';
  const aberta = (i, j) => letraEm(i, j) !== '#';
  const alto = ambiente === 'casa' ? 2.7 : 2.9;
  const vistos = new Set();

  planta.forEach((linha, j) => [...linha].forEach((letra, i) => {
    const [x, z] = pontoDaPlanta(interior, i, j);
    if (letra === '#') {
      // Parede só onde encosta em chão. As do lado sul ficam baixas, para se ver o recinto
      const encosta = [-1, 0, 1].some((b) => [-1, 0, 1].some((a) => aberta(i + a, j + b)));
      if (!encosta) return;
      const naFrente = [-1, 0, 1].some((a) => aberta(i + a, j - 1));
      const h = naFrente ? 0.7 : alto + (ambiente === 'caverna' ? ((i * 7 + j * 5) % 4) * 0.22 : 0);
      altas.push(caixa(cores.parede, [C, h, C], [x, h / 2, z]), caixa(cores.topo, [C, 0.08, C], [x, h + 0.04, z]));
      if (ambiente === 'casa' && !naFrente && aberta(i, j + 1)) fixas.push(caixa(cores.topo, [C, 0.22, 0.1], [x, 0.11, z + C / 2 + 0.03]));
      return;
    }
    fixas.push(caixa(cores.piso[(i + j) % 2], [C, 0.1, C], [x, -0.05, z]));
    if (letra === 't') fixas.push(caixa(0xb4433a, [C, 0.04, C], [x, 0.03, z]), caixa(0xe0b060, [C * 0.55, 0.05, C * 0.55], [x, 0.035, z]));
    if (letra === 'e') claras.push(caixa(0xfff1c2, [C * 0.8, 0.05, C * 0.5], [x, 0.03, z + C * 0.2]));
    const tipo = MOVEIS[letra];
    if (!tipo || tipo === 'bau' || vistos.has(`${i},${j}`)) return;
    let largura = 1;
    let fundo = 1;
    if ('kmsfh'.includes(letra)) {
      while (linha[i + largura] === letra) largura++;
      while (largura === 1 && letraEm(i, j + fundo) === letra) fundo++;
    }
    for (let b = 0; b < fundo; b++) for (let a = 0; a < largura; a++) vistos.add(`${i + a},${j + b}`);
    const [mx, mz] = [x + ((largura - 1) * C) / 2, z + ((fundo - 1) * C) / 2];
    const por = (lista, pecas) => pecas.forEach((p) => {
      p.geo.translate(mx, 0, mz);
      lista.push(p);
    });
    if (DESENHOS[tipo]) por(altas, DESENHOS[tipo](largura * C, fundo * C, cores));
    if (BRILHANTES[tipo]) por(claras, BRILHANTES[tipo](largura * C, fundo * C, bioma));
  }));

  const grupo = new THREE.Group();
  const por = (pecas, material, { faz = false, recebe = false }) => {
    if (!pecas.length) return;
    const mesh = new THREE.Mesh(juntar(pecas), material);
    mesh.frustumCulled = false;
    mesh.castShadow = faz;
    mesh.receiveShadow = recebe; // parede que recebe sombra fica listrada
    grupo.add(mesh);
  };
  por(fixas, applyRollingLogShader(materialDeCores()), { recebe: true });
  por(altas, applyRollingLogShader(materialDeCores(), { abreParaOGrupo: true }), { faz: true });
  por(claras, applyRollingLogShader(new THREE.MeshBasicMaterial({ vertexColors: true }), { neblina: 0.6 }), {});
  return grupo;
}

// Baú com tampa solta: { grupo, tampa }. As geometrias são de todos os baús.
let bau = null;
export function criarBau() {
  if (!bau) {
    const material = applyRollingLogShader(materialDeCores());
    const [dourado, madeira] = [0xfacc15, 0x8a5a2b];
    const materialDaTampa = applyRollingLogShader(materialDeCores());
    materialDaTampa.side = THREE.DoubleSide; // aberta, mostra o lado de dentro
    bau = {
      material,
      materialDaTampa,
      caixa: juntar([caixa(madeira, [1.3, 0.6, 0.85], [0, 0.3, 0]), caixa(dourado, [0.14, 0.62, 0.89], [-0.45, 0.3, 0]), caixa(dourado, [0.14, 0.62, 0.89], [0.45, 0.3, 0]), caixa(0x2a1a0e, [1.1, 0.02, 0.65], [0, 0.61, 0])]),
      tampa: juntar([caixa(madeira, [1.34, 0.34, 0.89], [0, 0.17, 0.445]), caixa(dourado, [0.16, 0.36, 0.93], [-0.45, 0.17, 0.445]), caixa(dourado, [0.16, 0.36, 0.93], [0.45, 0.17, 0.445]), caixa(dourado, [0.26, 0.26, 0.08], [0, 0.06, 0.92])])
    };
  }
  const grupo = new THREE.Group();
  const base = new THREE.Mesh(bau.caixa, bau.material);
  const tampa = new THREE.Mesh(bau.tampa, bau.materialDaTampa);
  tampa.position.set(0, 0.6, -0.445);
  base.castShadow = tampa.castShadow = true;
  grupo.add(base, tampa);
  grupo.scale.setScalar(1.15);
  return { grupo, tampa };
}
