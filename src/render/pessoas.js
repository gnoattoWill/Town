// Monta qualquer pessoa a partir da aparência e do equipamento: grupo, recrutas e NPCs saem daqui.
// Partes que se mexem têm nome: PernaE, PernaD, SlashPivot (arma de corte), SlashArc e Cajado.
import { EQUIPAMENTOS } from '../data/equipamentos.js';
import { caixa, cone, juntar, materialDeCores, peca, tubo } from './pecas.js';
import { applyRollingLogShader } from './rollingLog.js';
import { descartar } from './modelos.js';
const THREE = globalThis.THREE;

const DOURADO = '#facc15';
const MADEIRA = '#78350f';
const ESCURO = '#1f2937';
const joia = (cor, raio, pos) => peca(new THREE.OctahedronGeometry(raio, 0), cor, pos);
const DEITADO = [Math.PI / 2, 0, 0];

// Cabeças de altura diferente: a túnica é mais baixa que a calça
const alturaDaCabeca = (ap) => (ap.corpo === 'tunica' ? 1.22 : 1.37);

const ROUPAS = {
  calca: (ap) => [
    caixa(ap.corDaRoupa, [0.62, 0.68, 0.36], [0, 0.79, 0]),
    caixa(ap.corDaRoupa, [0.2, 0.52, 0.2], [-0.42, 0.82, 0])
  ],
  tunica: (ap) => [
    cone(ap.corDaRoupa, 0.45, 1.05, 6, [0, 0.525, 0]),
    caixa(DOURADO, [0.5, 0.12, 0.5], [0, 0.62, 0])
  ]
};

const CABELOS = {
  careca: () => [],
  curto: (c, y) => [caixa(c, [0.52, 0.14, 0.5], [0, y + 0.25, -0.01]), caixa(c, [0.52, 0.34, 0.12], [0, y + 0.06, -0.21])],
  longo: (c, y) => [caixa(c, [0.52, 0.14, 0.5], [0, y + 0.25, -0.01]), caixa(c, [0.54, 0.78, 0.14], [0, y - 0.14, -0.23]),
    caixa(c, [0.07, 0.5, 0.2], [-0.27, y, -0.08]), caixa(c, [0.07, 0.5, 0.2], [0.27, y, -0.08])],
  coque: (c, y) => [caixa(c, [0.52, 0.14, 0.5], [0, y + 0.25, -0.01]), caixa(c, [0.52, 0.3, 0.1], [0, y + 0.08, -0.22]),
    caixa(c, [0.26, 0.24, 0.26], [0, y + 0.4, -0.14])],
  moicano: (c, y) => [caixa(c, [0.12, 0.26, 0.52], [0, y + 0.34, -0.02]), caixa(c, [0.12, 0.34, 0.1], [0, y + 0.1, -0.24])]
};

const ROSTOS = {
  nada: () => [],
  barba: (ap, y) => [caixa(ap.corDoCabelo, [0.44, 0.17, 0.1], [0, y - 0.17, 0.22]), caixa(ap.corDoCabelo, [0.26, 0.12, 0.08], [0, y - 0.29, 0.21])],
  oculos: (ap, y) => [caixa(ESCURO, [0.18, 0.15, 0.03], [-0.12, y + 0.02, 0.25]), caixa(ESCURO, [0.18, 0.15, 0.03], [0.12, y + 0.02, 0.25]),
    caixa('#bae6fd', [0.12, 0.09, 0.03], [-0.12, y + 0.02, 0.26]), caixa('#bae6fd', [0.12, 0.09, 0.03], [0.12, y + 0.02, 0.26])],
  tapaOlho: (ap, y) => [caixa(ESCURO, [0.17, 0.16, 0.04], [0.12, y + 0.02, 0.24]), caixa(ESCURO, [0.51, 0.05, 0.49], [0, y + 0.12, 0])]
};

const COSTAS = {
  nada: () => [],
  capa: (ap) => [caixa(ap.corDoDetalhe, [0.56, 0.78, 0.08], [0, 0.72, ap.corpo === 'tunica' ? -0.32 : -0.24], [0.14, 0, 0])],
  bolsa: () => [caixa('#92400e', [0.44, 0.46, 0.24], [0, 0.8, -0.32]), caixa(DOURADO, [0.12, 0.1, 0.04], [0, 0.86, -0.45])]
};

const CABECAS = {
  elmo: (cor, y) => [caixa(cor, [0.56, 0.2, 0.54], [0, y + 0.23, 0]), caixa(DOURADO, [0.14, 0.14, 0.34], [0, y + 0.38, 0])],
  chapeu: (cor, y) => [tubo(cor, 0.55, 0.55, 0.08, 6, [0, y + 0.22, 0]), cone(cor, 0.32, 0.65, 6, [0, y + 0.55, 0])],
  bandana: (cor, y) => [caixa(cor, [0.54, 0.12, 0.52], [0, y + 0.17, 0]), caixa(cor, [0.1, 0.24, 0.05], [0.14, y + 0.06, -0.29], [0.2, 0, 0.3])],
  coroa: (cor, y) => [caixa(cor, [0.54, 0.1, 0.52], [0, y + 0.3, 0]), joia('#dc2626', 0.07, [0, y + 0.32, 0.27]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cone(cor, 0.08, 0.16, 4, [a * 0.21, y + 0.42, b * 0.2]))]
};

const peitoral = (cor, ap) => {
  const tunica = ap.corpo === 'tunica';
  return [
    caixa(cor, tunica ? [0.48, 0.34, 0.42] : [0.66, 0.46, 0.42], [0, tunica ? 0.86 : 0.88, 0]),
    caixa(cor, [0.26, 0.14, 0.32], [tunica ? -0.3 : -0.42, 1.08, 0]),
    caixa(cor, [0.26, 0.14, 0.32], [tunica ? 0.3 : 0.42, 1.08, 0])
  ];
};

// Armas de corte: apontam para a frente (+Z), na mão direita. Origem no ombro.
const X = 0.38;
const cabo = (ate) => caixa(MADEIRA, [0.07, 0.07, ate - 0.3], [X, 0, (ate + 0.3) / 2]);
const ARMAS = {
  espada: (cor) => [caixa(DOURADO, [0.34, 0.08, 0.08], [X, 0, 0.44]), caixa(cor, [0.12, 0.06, 1.15], [X, 0, 1.02]),
    cone(cor, 0.08, 0.26, 4, [X, 0, 1.72], DEITADO)],
  adaga: (cor) => [caixa(DOURADO, [0.24, 0.08, 0.07], [X, 0, 0.44]), caixa(cor, [0.11, 0.05, 0.42], [X, 0, 0.68]),
    cone(cor, 0.07, 0.2, 4, [X, 0, 0.98], DEITADO)],
  lanca: (cor) => [cabo(1.75), caixa(DOURADO, [0.16, 0.12, 0.08], [X, 0, 1.7]), cone(cor, 0.13, 0.48, 4, [X, 0, 1.96], DEITADO)],
  machado: (cor) => [cabo(1.5), caixa(cor, [0.3, 0.07, 0.34], [X + 0.18, 0, 1.3]), caixa(cor, [0.14, 0.07, 0.52], [X + 0.36, 0, 1.3])],
  martelo: (cor) => [cabo(1.2), caixa(cor, [0.52, 0.28, 0.28], [X, 0, 1.24]), caixa(DOURADO, [0.1, 0.3, 0.3], [X, 0, 1.24])]
};

function arco() {
  const geo = new THREE.RingGeometry(0.6, 2.05, 16, 1, 0, Math.PI).rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
  m.name = 'SlashArc';
  m.position.set(0, 0.82, 0.1);
  m.visible = false;
  return m;
}

// Troca o que há no grupo pela pessoa. parado: um desenho só, sem partes que se mexem, com a curva do mundo.
export function vestir(grupo, pessoa, parado = false) {
  descartar(grupo);
  grupo.clear();
  delete grupo.userData.pernas;
  if (!pessoa) return grupo;

  const { aparencia: ap, equipamento: eq } = pessoa;
  const material = parado ? applyRollingLogShader(materialDeCores()) : materialDeCores();
  const por = (pecas, nome, [x, y, z] = [0, 0, 0], onde = grupo) => {
    const m = new THREE.Mesh(juntar(pecas), material);
    m.name = nome;
    m.position.set(x, y, z);
    m.castShadow = true;
    onde.add(m);
    return m;
  };

  const y = alturaDaCabeca(ap);
  const arma = EQUIPAMENTOS[eq.arma];
  const cabeca = ap.chapeu === 'mostrar' ? EQUIPAMENTOS[eq.cabeca] : null;
  const corpo = EQUIPAMENTOS[eq.corpo];
  const comCajado = arma?.modelo === 'cajado';
  // Chapéu fecha em cima: sobra só o cabelo de trás e dos lados
  const cabelo = CABELOS[ap.cabelo](ap.corDoCabelo, y);
  const pecas = [
    ...ROUPAS[ap.corpo](ap),
    caixa(ap.pele, [0.48, 0.46, 0.46], [0, y, 0]),
    caixa(ESCURO, [0.07, 0.11, 0.03], [-0.12, y + 0.02, 0.23]),
    caixa(ESCURO, [0.07, 0.11, 0.03], [0.12, y + 0.02, 0.23]),
    ...ROSTOS[ap.rosto](ap, y),
    ...(cabeca && ap.cabelo !== 'longo' ? cabelo.slice(1, 2) : cabeca ? cabelo.slice(1) : cabelo),
    ...COSTAS[ap.costas](ap),
    ...(cabeca ? CABECAS[cabeca.modelo](cabeca.cor ?? ap.corDoDetalhe, y) : []),
    ...(corpo ? peitoral(corpo.cor, ap) : ap.corpo === 'calca' ? [joia('#38bdf8', 0.1, [0, 0.85, 0.2])] : [])
  ];

  const perna = () => caixa(ESCURO, [0.24, 0.45, 0.24], [0, -0.225, 0]);
  if (ap.corpo === 'calca') {
    for (const [nome, x] of [['PernaE', -0.15], ['PernaD', 0.15]]) {
      const p = perna();
      if (!parado) por([p], nome, [x, 0.45, 0]);
      else pecas.push({ ...p, geo: p.geo.translate(x, 0.45, 0) });
    }
  }

  if (comCajado || !arma) {
    if (ap.corpo === 'calca') pecas.push(caixa(ap.corDaRoupa, [0.2, 0.52, 0.2], [0.42, 0.82, 0]));
  }
  if (comCajado) {
    const vara = [tubo(MADEIRA, 0.05, 0.05, 1.45, 6, [0, 0.72, 0]), joia(arma.cor, 0.17, [0, 1.52, 0])];
    if (parado) for (const p of vara) pecas.push({ ...p, geo: p.geo.translate(0.5, 0, 0.2) });
    else {
      // Haste e esfera no mesmo grupo, para o parry girar os dois juntos
      const cajado = new THREE.Group();
      cajado.name = 'Cajado';
      cajado.position.set(0.45, 0, 0.15);
      por(vara, '', [0, 0, 0], cajado);
      grupo.add(cajado);
    }
  } else if (arma) {
    const mao = [caixa(ap.corDaRoupa, [0.2, 0.2, 0.48], [X, 0, 0.18]), ...ARMAS[arma.modelo](arma.cor)];
    // Parado, descansa a arma apontada para o chão
    if (parado) for (const p of mao) pecas.push({ ...p, geo: p.geo.rotateX(0.55).translate(0, 0.98, 0) });
    else {
      const pivo = new THREE.Group();
      pivo.name = 'SlashPivot';
      pivo.position.set(0, 0.85, 0);
      por(mao, '', [0, 0, 0], pivo);
      grupo.add(pivo, arco());
    }
  }
  por(pecas, '');
  return grupo;
}
