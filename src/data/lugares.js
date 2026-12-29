// Cidades, vilas e casas da ilha, e as estradas entre elas. Cada letra da planta é um bloco; o norte é a primeira linha.
//   .  chão do bioma   =  rua   :  praça   #  muralha   ~  lago   a  planta do bioma
//   C  casa   S  sobrado   T  torre   P  poço   B  banca   G  boca de gruta   D  porta de masmorra   F  farol
//   M  moinho   A  árvore anciã   E  ossada   N  navio   O  pedra em pé   R  coluna   L  lápide   X  cristal   K  altar
//   W, Y, Z  sedes das guildas de guerreiros, magos e ladrões   U  baú. Letras iguais e juntas formam uma construção só.
// cx, cz: bloco do canto noroeste. nivel: altura do chão; sem ele, segue o terreno.
export const CELULA = 150 / 64;
const GRADE = 160;

const CIDADE = [
  '###########===###########',
  '#.TT......a===a......TT.#',
  '#.TT.WWW.CC===CC.YYY.TT.#',
  '#....WWW.CC===CC.YYY....#',
  '#=======================#',
  '#.CC.CC.CC.===.CC.CC.CC.#',
  '#.CC.CC.CC.===.CC.CC.CC.#',
  '#=======================#',
  '#.CC.=:::::::::::::=.CC.#',
  '#.CC.=:::::::::::::=.CC.#',
  '#a...=:B:::::::::B:=...a#',
  '======:::::::::::::======',
  '======:::::::::::::======',
  '#a...=:B:::::::::B:=...a#',
  '#.CC.=::::::::::P::=.CC.#',
  '#.CC.=:::::::::::::=.CC.#',
  '#=======================#',
  '#.CC.SSS.CC===CC.SSS.CC.#',
  '#.CC.SSS.CC===CC.SSS.CC.#',
  '#=======================#',
  '#.CC.CC.CC.===.CC.CC.CC.#',
  '#.CC.CC.CC.===.CC.CC.CC.#',
  '#.........a===a.........#',
  '###########===###########'
];
const CIDADE_DO_DESERTO = [
  '########===########',
  '#.TT.a..===..a.TT.#',
  '#.TT.CC.===.CC.TT.#',
  '#....CC.===.CC....#',
  '#=================#',
  '#.CC.:::::::::.CC.#',
  '#.CC.B:::::::B.CC.#',
  '=====:::::::::=====',
  '=====:::::::::=====',
  '#.CC.B:::::::B.CC.#',
  '#.CC.:::::::::.CC.#',
  '#=================#',
  '#.ZZZ.a~~~~~a.SSS.#',
  '#.ZZZ.~~~~~~~.SSS.#',
  '#.....a~~~~~a.....#',
  '#=================#',
  '########===########'
];
const VILA_A = [
  '.a...===...a.',
  '.CC..===..CC.',
  '.CC..===..CC.',
  '=============',
  '...:::::::...',
  'CC.:::::::.CC',
  'CC.:::::::.CC',
  '===:::::::===',
  '===:::::::===',
  '.CC.:::::.CC.',
  '.CC..=P=..CC.',
  '.....===.....',
  '.a...===...a.'
];
const VILA_B = [
  'a....===....a',
  '.SSS.===.CC..',
  '.SSS.===.CC..',
  '=============',
  '.CC:::::::...',
  '.CC:::::::.CC',
  '...:::::::.CC',
  '===:::::::===',
  '===:::::P:===',
  '.CC..===..CC.',
  '.CC..===..CC.',
  '.....===.....',
  'a....===....a'
];
// O que cada letra constrói, e se tem porta para dentro (sempre no lado sul)
export const TIPOS = {
  C: 'casa', S: 'sobrado', T: 'torre', P: 'poco', B: 'banca', G: 'gruta', D: 'masmorra', F: 'farol', M: 'moinho', A: 'arvore',
  E: 'ossada', N: 'navio', O: 'pedra', R: 'coluna', L: 'lapide', X: 'cristal', K: 'altar',
  W: 'guildaGuerreiros', Y: 'guildaMagos', Z: 'guildaLadroes'
};
const COM_PORTA = ['casa', 'sobrado', 'torre', 'gruta', 'masmorra', 'farol', 'moinho', 'guildaGuerreiros', 'guildaMagos', 'guildaLadroes'];

const BOCA_DE_GRUTA = ['.....', '.GGG.', '.GGG.', '.....'];
const ENTRADA_DE_MASMORRA = ['a.....a', 'R.DDD.R', '..DDD..', 'R.:::.R', '...:...'];
const SITIO = ['.....', '.CC.a', '.CC..', '..=..'];

export const LUGARES = [
  { id: 'pedraclara', nome: 'Pedra Clara', tipo: 'cidade', bioma: 'campo', cx: 69, cz: 66, nivel: 0, planta: CIDADE },
  { id: 'areal', nome: 'Areal', tipo: 'cidade', bioma: 'deserto', cx: 111, cz: 98, nivel: 1, planta: CIDADE_DO_DESERTO },
  { id: 'ribeira', nome: 'Ribeira', tipo: 'vila', bioma: 'campo', cx: 66, cz: 118, nivel: 1, planta: VILA_B },
  { id: 'pinhal', nome: 'Pinhal', tipo: 'vila', bioma: 'floresta', cx: 30, cz: 78, nivel: 2, planta: VILA_A },
  { id: 'vilabranca', nome: 'Vila Branca', tipo: 'vila', bioma: 'gelo', cx: 100, cz: 32, nivel: 3, planta: VILA_B },
  { id: 'brasa', nome: 'Vila da Brasa', tipo: 'vila', bioma: 'vulcao', cx: 54, cz: 38, nivel: 3, planta: VILA_A },
  ...[[86, 95], [98, 118], [91, 57], [46, 91], [24, 96], [127, 84], [141, 90], [86, 43], [129, 45], [50, 65], [72, 31]].map(([cx, cz], i) => ({ id: `sitio${i + 1}`, nome: null, tipo: 'sitio', cx, cz, planta: SITIO })),

  // Cavernas: uma por bioma. O lado de dentro está em src/data/interiores.js
  ...[
    ['gruta-campo', 'Gruta do Riacho', 79, 110], ['gruta-floresta', 'Toca das Raízes', 16, 86], ['gruta-deserto', 'Caverna do Escorpião', 146, 98],
    ['gruta-gelo', 'Caverna de Cristal', 109, 62], ['gruta-vulcao', 'Fenda de Brasa', 56, 30]
  ].map(([id, nome, cx, cz]) => ({ id, nome, icone: '🕳️', tipo: 'caverna', cx, cz, planta: BOCA_DE_GRUTA })),
  // Masmorras. dentro: qual planta de src/data/interiores.js
  ...[
    ['cripta', 'Cripta dos Esquecidos', 40, 117], ['templo', 'Templo do Sol', 128, 118], ['forja', 'Forja Antiga', 54, 20]
  ].map(([id, nome, cx, cz]) => ({ id, nome, icone: '🏛️', tipo: 'masmorra', dentro: id, cx, cz, planta: ENTRADA_DE_MASMORRA })),
  // Pontos de interesse, cada um com um baú
  ...[
    ['moinho', 'Moinho Velho', '🌾', 79, 102, ['......', '.MM.U.', '.MM...', '......'], { ouro: 8, itens: ['erva'] }],
    ['circulo', 'Círculo de Pedras', '🗿', 96, 126, ['..O.O..', '.......', 'O.....O', '...U...', 'O.....O', '.......', '..O.O..'], { ouro: 10, itens: ['gota'] }],
    ['farol', 'Farol do Sul', '🗼', 84, 138, ['......', '.FF.U.', '.FF...', '......'], { ouro: 10, itens: ['bandana'] }],
    ['anciao', 'Árvore Anciã', '🌳', 32, 104, ['......', '.AA...', '.AA.U.', '......'], { ouro: 10, itens: ['erva', 'erva'] }],
    ['cemiterio', 'Cemitério Esquecido', '🪦', 44, 108, ['a.....a', '.L.L.L.', '.......', '.L.L.L.', '...U...'], { ouro: 14, itens: ['pena'] }],
    ['ossada', 'Ossada Gigante', '🦴', 146, 80, ['.......', '.EEEE..', '.EEEE.U', '.......'], { ouro: 15, itens: ['gota'] }],
    ['ruinas', 'Ruínas do Sol', '🏺', 122, 74, ['R.R.R', '..U..', 'R.O.R', '.....', 'R...R'], { ouro: 18, itens: ['erva'] }],
    ['cristais', 'Jardim de Cristais', '💎', 112, 23, ['X..X.', '.....', '..U.X', 'X....', '.X..X'], { ouro: 18, itens: ['gota', 'gota'] }],
    ['navio', 'Navio Preso no Gelo', '⛵', 139, 51, ['.......', '.NNNN..', '.NNNN.U', '.......'], { ouro: 22, itens: ['pena'] }],
    ['altar', 'Altar de Obsidiana', '🔥', 66, 21, ['R...R', '.....', '..K..', '.U...', 'R...R'], { ouro: 20, itens: ['gota'] }],
    ['vigia', 'Vigia Caída', '🏚️', 77, 24, ['......', '.TT.R.', '.TT...', '...U.R', 'R.....'], { ouro: 20, itens: ['erva', 'pena'] }]
  ].map(([id, nome, icone, cx, cz, planta, tesouro]) => ({ id, nome, icone, tipo: 'ponto', cx, cz, planta, tesouros: [tesouro] }))
];
// Onde mora gente: inimigo não entra nem nasce por perto
export const ehHabitado = (l) => ['cidade', 'vila', 'sitio'].includes(l.tipo);

const lugar = (id) => LUGARES.find((l) => l.id === id);
// Ponto do mundo no meio de um bloco da planta; aceita frações e posições fora dela
export const pontoDaPlanta = (l, i, j) => [(l.cx + i + 0.5) * CELULA - (GRADE * CELULA) / 2, (l.cz + j + 0.5) * CELULA - (GRADE * CELULA) / 2];

// As construções de uma planta, em unidades do mundo. i e j: bloco do canto noroeste de cada uma.
export function lerPlanta(lugar) {
  const { planta } = lugar;
  const vistos = new Set();
  const lista = [];
  planta.forEach((linha, j) => [...linha].forEach((letra, i) => {
    if (!TIPOS[letra] || vistos.has(`${i},${j}`)) return;
    let largura = 1;
    let fundo = 1;
    while (planta[j][i + largura] === letra) largura++;
    while (planta[j + fundo]?.[i] === letra) fundo++;
    for (let b = 0; b < fundo; b++) for (let a = 0; a < largura; a++) vistos.add(`${i + a},${j + b}`);
    const [x, z] = pontoDaPlanta(lugar, i + (largura - 1) / 2, j + (fundo - 1) / 2);
    const tipo = TIPOS[letra];
    const variacao = (lugar.cx + i) * 7 + (lugar.cz + j) * 13; // sempre a mesma casa no mesmo lugar
    const c = { tipo, i, j, x, z, largura: largura * CELULA, fundo: fundo * CELULA, variacao, porta: null };
    if (COM_PORTA.includes(tipo)) {
      const desvio = tipo === 'casa' ? (variacao % 2 ? 1 : -1) * (c.largura - 0.8) * 0.2 : 0;
      c.porta = { x: x + desvio, z: z + c.fundo / 2 };
    }
    lista.push(c);
  }));
  return lista;
}

// Portão: o meio da rua que chega à borda da planta
export function portao(id, lado) {
  const l = lugar(id);
  const [altura, largura] = [l.planta.length, l.planta[0].length];
  const deLado = lado === 'leste' || lado === 'oeste';
  const borda = deLado ? l.planta.map((linha) => linha[lado === 'leste' ? largura - 1 : 0]) : [...l.planta[lado === 'sul' ? altura - 1 : 0]];
  const ruas = borda.flatMap((c, i) => (c === '=' ? [i] : []));
  // Se houver mais de uma rua, vale a mais perto do meio
  const meio = (borda.length - 1) / 2;
  const perto = ruas.filter((i) => Math.abs(i - meio) <= 2);
  const m = perto.reduce((s, i) => s + i, 0) / perto.length;
  if (deLado) return pontoDaPlanta(l, lado === 'leste' ? largura - 0.5 : -0.5, m);
  return pontoDaPlanta(l, m, lado === 'sul' ? altura - 0.5 : -0.5);
}

// [lugar, portão, lugar, portão, curvas no caminho]
export const ESTRADAS = [
  ['pedraclara', 'norte', 'brasa', 'sul', [[6, -48], [-50, -56]]],
  ['pedraclara', 'norte', 'vilabranca', 'sul', [[8, -50], [40, -66], [62, -70]]],
  ['pedraclara', 'oeste', 'pinhal', 'leste', [[-50, 4], [-72, 14]]],
  ['pedraclara', 'leste', 'areal', 'norte', [[58, 4], [76, 22], [94, 28]]],
  ['pedraclara', 'sul', 'ribeira', 'norte', [[4, 48], [-14, 66]]],
  ['ribeira', 'leste', 'areal', 'oeste', [[24, 100], [44, 78]]],
  ['pinhal', 'norte', 'brasa', 'oeste', [[-100, -28], [-84, -50]]],
  ['vilabranca', 'leste', 'areal', 'leste', [[112, -70], [128, -20], [142, 40]]]
].map(([a, ladoA, b, ladoB, curvas]) => [portao(a, ladoA), ...curvas, portao(b, ladoB)]);

// Rios, da nascente à foz
export const RIOS = [
  [[-20, -80], [-26, -40], [-46, -20], [-52, 20], [-44, 50], [-60, 90], [-70, 150]],
  [[30, -110], [30, -60], [56, -30], [60, 0], [48, 40], [30, 64], [26, 100], [30, 160]],
  [[-110, -60], [-128, -20], [-124, 20], [-170, 40]],
  [[80, -60], [110, -30], [175, -20]]
];
