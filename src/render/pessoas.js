// Monta qualquer pessoa a partir da aparência e do equipamento: grupo, recrutas e NPCs saem daqui.
// O corpo é o mesmo para todos; roupa, armadura, cabelo e arma vão por cima.
// Partes que se mexem têm nome: PernaE, PernaD, BracoE, BracoD, Guardada (arma na bainha),
// SlashPivot (braço direito com a arma na mão) e SlashArc (rastro do golpe). Ver empunhar().
import { criarRastro } from './animAtaque.js';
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

// Medidas do corpo padrão. A origem é o chão, entre os pés.
const CABECA_Y = 1.37;
const QUADRIL = { x: 0.15, y: 0.48 };
const OMBRO = { x: 0.37, y: 1.06 };

const tronco = (ap) => [
  caixa(ap.corDaRoupa, [0.56, 0.62, 0.34], [0, 0.8, 0]),
  caixa(ESCURO, [0.58, 0.09, 0.36], [0, 0.53, 0]),
  caixa(DOURADO, [0.12, 0.09, 0.03], [0, 0.53, 0.185])
];
const saia = (ap) => [tubo(ap.corDaRoupa, 0.33, 0.47, 0.42, 6, [0, 0.31, 0])];

// Pendurados na junta: o topo fica em y = 0
const perna = (greva) => [
  caixa(ESCURO, [0.23, 0.36, 0.24], [0, -0.18, 0]),
  caixa(greva ?? '#3f2a1d', [0.25, 0.14, 0.32], [0, -0.41, 0.03]),
  ...(greva ? [caixa(greva, [0.28, 0.24, 0.29], [0, -0.22, 0])] : [])
];
const braco = (ap, manopla) => [
  caixa(ap.corDaRoupa, [0.18, 0.38, 0.2], [0, -0.17, 0]),
  caixa(ap.pele, [0.16, 0.14, 0.17], [0, -0.43, 0]),
  ...(manopla ? [caixa(manopla, [0.23, 0.22, 0.25], [0, -0.28, 0])] : [])
];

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
  capa: (ap) => [caixa(ap.corDoDetalhe, [0.56, 0.78, 0.08], [0, 0.72, -0.24], [0.14, 0, 0])],
  bolsa: () => [caixa('#92400e', [0.44, 0.46, 0.24], [0, 0.8, -0.32]), caixa(DOURADO, [0.12, 0.1, 0.04], [0, 0.86, -0.45])]
};

const CABECAS = {
  elmo: (cor, y) => [caixa(cor, [0.56, 0.2, 0.54], [0, y + 0.23, 0]), caixa(DOURADO, [0.14, 0.14, 0.34], [0, y + 0.38, 0])],
  chapeu: (cor, y) => [tubo(cor, 0.55, 0.55, 0.08, 6, [0, y + 0.22, 0]), cone(cor, 0.32, 0.65, 6, [0, y + 0.55, 0])],
  bandana: (cor, y) => [caixa(cor, [0.54, 0.12, 0.52], [0, y + 0.17, 0]), caixa(cor, [0.1, 0.24, 0.05], [0.14, y + 0.06, -0.29], [0.2, 0, 0.3])],
  coroa: (cor, y) => [caixa(cor, [0.54, 0.1, 0.52], [0, y + 0.3, 0]), joia('#dc2626', 0.07, [0, y + 0.32, 0.27]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cone(cor, 0.08, 0.16, 4, [a * 0.21, y + 0.42, b * 0.2]))],
  capuz: (cor, y) => [caixa(cor, [0.56, 0.14, 0.54], [0, y + 0.27, 0]), caixa(cor, [0.56, 0.52, 0.12], [0, y, -0.25]),
    caixa(cor, [0.07, 0.5, 0.4], [-0.27, y, -0.08]), caixa(cor, [0.07, 0.5, 0.4], [0.27, y, -0.08]), cone(cor, 0.2, 0.26, 4, [0, y + 0.42, -0.12])]
};

const peitoral = (cor) => [
  caixa(cor, [0.62, 0.46, 0.42], [0, 0.88, 0]),
  caixa(cor, [0.27, 0.14, 0.3], [-OMBRO.x, 1.1, 0]),
  caixa(cor, [0.27, 0.14, 0.3], [OMBRO.x, 1.1, 0])
];

// Armas: apontam para a frente (+Z), na mão direita.
const X = 0.38;
const cabo = (ate) => caixa(MADEIRA, [0.07, 0.07, ate - 0.3], [X, 0, (ate + 0.3) / 2]);
const ARMAS = {
  espada: (cor) => [caixa(DOURADO, [0.34, 0.08, 0.08], [X, 0, 0.44]), caixa(cor, [0.12, 0.06, 1.15], [X, 0, 1.02]),
    cone(cor, 0.08, 0.26, 4, [X, 0, 1.72], DEITADO)],
  adaga: (cor) => [caixa(DOURADO, [0.24, 0.08, 0.07], [X, 0, 0.44]), caixa(cor, [0.11, 0.05, 0.42], [X, 0, 0.68]),
    cone(cor, 0.07, 0.2, 4, [X, 0, 0.98], DEITADO)],
  lanca: (cor) => [cabo(1.75), caixa(DOURADO, [0.16, 0.12, 0.08], [X, 0, 1.7]), cone(cor, 0.13, 0.48, 4, [X, 0, 1.96], DEITADO)],
  machado: (cor) => [cabo(1.5), caixa(cor, [0.3, 0.07, 0.34], [X + 0.18, 0, 1.3]), caixa(cor, [0.14, 0.07, 0.52], [X + 0.36, 0, 1.3])],
  martelo: (cor) => [cabo(1.2), caixa(cor, [0.52, 0.28, 0.28], [X, 0, 1.24]), caixa(DOURADO, [0.1, 0.3, 0.3], [X, 0, 1.24])],
  cajado: (cor) => [tubo(MADEIRA, 0.05, 0.05, 1.45, 6, [X, 0, 0.72], DEITADO), joia(cor, 0.17, [X, 0, 1.52])]
};
const MAO_Y = 0.95; // altura do braço esticado com a arma

// Como cada arma fica guardada. meio: centro dela no comprimento; ponta: para onde aponta; giro: inclinação.
const NAS_COSTAS = { ponta: 'cima', giro: 0.5, pos: [0, 0.95, -0.3] };
const GUARDADAS = {
  espada: { meio: 1, ponta: 'baixo', giro: -0.6, pos: [0, 0.92, -0.3], bainha: [0.17, 0.12, 1.4, 1.18] },
  adaga: { meio: 0.6, ponta: 'baixo', giro: 0, pos: [-0.36, 0.5, -0.02], bainha: [0.15, 0.12, 0.6, 0.82] },
  lanca: { ...NAS_COSTAS, meio: 1.1 },
  machado: { ...NAS_COSTAS, meio: 0.9 },
  martelo: { ...NAS_COSTAS, meio: 0.8 },
  cajado: { ...NAS_COSTAS, meio: 0.8 }
};
function guardada({ modelo, cor }, recuo) {
  const { meio, ponta, giro, pos: [x, y, z], bainha } = GUARDADAS[modelo];
  const pecas = ARMAS[modelo](cor);
  if (bainha) {
    const [l, a, comprimento, centro] = bainha;
    pecas.push(caixa('#3f2a1d', [l, a, comprimento], [X, 0, centro]));
  }
  for (const p of pecas) {
    p.geo.translate(-X, 0, -meio).rotateX(ponta === 'baixo' ? Math.PI / 2 : -Math.PI / 2).rotateZ(giro)
      .translate(x, y, z - (modelo === 'adaga' ? 0 : recuo));
  }
  return pecas;
}
// O que está nas costas empurra a arma para trás
const RECUO = { nada: 0, capa: 0.06, bolsa: 0.24 };

// Troca o que há no grupo pela pessoa. parado: um desenho só, sem partes que se mexem, com a curva do mundo e a arma guardada.
export function vestir(grupo, pessoa, parado = false) {
  descartar(grupo);
  grupo.clear();
  delete grupo.userData.membros;
  if (!pessoa) return grupo;
  grupo.rotation.order = 'YXZ'; // inclina para a frente da pessoa, não do mundo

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

  const y = CABECA_Y;
  const arma = EQUIPAMENTOS[eq.arma];
  const cabeca = ap.chapeu === 'mostrar' ? EQUIPAMENTOS[eq.cabeca] : null;
  const armadura = EQUIPAMENTOS[eq.corpo];
  const manopla = EQUIPAMENTOS[eq.bracos]?.cor;
  const greva = EQUIPAMENTOS[eq.pernas]?.cor;
  // Chapéu fecha em cima: sobra só o cabelo de trás e dos lados
  const cabelo = CABELOS[ap.cabelo](ap.corDoCabelo, y);
  const pecas = [
    ...tronco(ap),
    ...(ap.corpo === 'tunica' ? saia(ap) : []),
    caixa(ap.pele, [0.48, 0.46, 0.46], [0, y, 0]),
    caixa(ESCURO, [0.07, 0.11, 0.03], [-0.12, y + 0.02, 0.23]),
    caixa(ESCURO, [0.07, 0.11, 0.03], [0.12, y + 0.02, 0.23]),
    ...ROSTOS[ap.rosto](ap, y),
    ...(cabeca && ap.cabelo !== 'longo' ? cabelo.slice(1, 2) : cabeca ? cabelo.slice(1) : cabelo),
    ...COSTAS[ap.costas](ap),
    ...(cabeca ? CABECAS[cabeca.modelo](cabeca.cor ?? ap.corDoDetalhe, y) : []),
    ...(armadura ? peitoral(armadura.cor) : [])
  ];

  const membros = [
    ['PernaE', perna(greva), [-QUADRIL.x, QUADRIL.y, 0]],
    ['PernaD', perna(greva), [QUADRIL.x, QUADRIL.y, 0]],
    ['BracoE', braco(ap, manopla), [-OMBRO.x, OMBRO.y, 0]],
    ['BracoD', braco(ap, manopla), [OMBRO.x, OMBRO.y, 0]]
  ];
  if (arma) membros.push(['Guardada', guardada(arma, RECUO[ap.costas]), [0, 0, 0]]);
  for (const [nome, lista, pos] of membros) {
    if (!parado) por(lista, nome, pos);
    else for (const p of lista) pecas.push({ ...p, geo: p.geo.translate(...pos) });
  }

  if (arma && !parado) {
    const pivo = new THREE.Group();
    pivo.name = 'SlashPivot';
    pivo.position.set(0, MAO_Y, 0);
    por([
      caixa(ap.corDaRoupa, [0.18, 0.2, 0.34], [X, 0, 0.13]),
      caixa(ap.pele, [0.17, 0.17, 0.15], [X, 0, 0.37]),
      ...(manopla ? [caixa(manopla, [0.24, 0.25, 0.22], [X, 0, 0.22])] : []),
      ...ARMAS[arma.modelo](arma.cor)
    ], '', [0, 0, 0], pivo);
    pivo.rotation.order = 'YXZ'; // primeiro ergue a ponta, depois gira para o lado
    pivo.userData.modelo = arma.modelo;
    grupo.add(pivo, criarRastro());
  }
  por(pecas, '');
  empunhar(grupo, false);
  return grupo;
}

// Tira a arma da bainha (sim) ou guarda. A arma fica na mão só durante o golpe e a guarda.
export function empunhar(grupo, sim) {
  const pivo = grupo.getObjectByName('SlashPivot');
  if (!pivo) return;
  pivo.visible = sim;
  if (!sim) {
    pivo.rotation.set(0, 0, 0);
    pivo.position.z = 0;
    grupo.getObjectByName('SlashArc').visible = false;
  }
  grupo.getObjectByName('Guardada').visible = !sim;
  grupo.getObjectByName('BracoD').visible = !sim;
}
