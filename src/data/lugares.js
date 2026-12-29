// Cidades, vilas e casas da ilha, e as estradas entre elas. Cada letra da planta é um bloco; o norte é a primeira linha.
//   .  chão do bioma   =  rua   :  praça   #  muralha   ~  lago   a  planta do bioma
//   C  casa   S  sobrado   T  torre   P  poço   B  banca. Letras iguais e juntas formam uma construção só.
// cx, cz: bloco do canto noroeste. nivel: altura do chão; sem ele, segue o terreno.
export const CELULA = 150 / 64;
const GRADE = 160;

const CIDADE = [
  '###########===###########',
  '#.TT......a===a......TT.#',
  '#.TT.SSS.CC===CC.SSS.TT.#',
  '#....SSS.CC===CC.SSS....#',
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
  '#.SSS.a~~~~~a.SSS.#',
  '#.SSS.~~~~~~~.SSS.#',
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
const SITIO = ['.....', '.CC.a', '.CC..', '..=..'];

export const LUGARES = [
  { id: 'pedraclara', nome: 'Pedra Clara', tipo: 'cidade', bioma: 'campo', cx: 69, cz: 66, nivel: 0, planta: CIDADE },
  { id: 'areal', nome: 'Areal', tipo: 'cidade', bioma: 'deserto', cx: 111, cz: 98, nivel: 1, planta: CIDADE_DO_DESERTO },
  { id: 'ribeira', nome: 'Ribeira', tipo: 'vila', bioma: 'campo', cx: 66, cz: 118, nivel: 1, planta: VILA_B },
  { id: 'pinhal', nome: 'Pinhal', tipo: 'vila', bioma: 'floresta', cx: 30, cz: 78, nivel: 2, planta: VILA_A },
  { id: 'vilabranca', nome: 'Vila Branca', tipo: 'vila', bioma: 'gelo', cx: 100, cz: 32, nivel: 3, planta: VILA_B },
  { id: 'brasa', nome: 'Vila da Brasa', tipo: 'vila', bioma: 'vulcao', cx: 54, cz: 38, nivel: 3, planta: VILA_A },
  ...[[86, 95], [98, 118], [91, 57], [46, 91], [24, 96], [127, 84], [141, 90], [86, 43], [129, 45], [50, 65], [72, 31]].map(([cx, cz], i) => ({ id: `sitio${i + 1}`, nome: null, tipo: 'sitio', cx, cz, planta: SITIO }))
];

const lugar = (id) => LUGARES.find((l) => l.id === id);
// Ponto do mundo no meio de um bloco da planta; aceita frações e posições fora dela
export const pontoDaPlanta = (l, i, j) => [(l.cx + i + 0.5) * CELULA - (GRADE * CELULA) / 2, (l.cz + j + 0.5) * CELULA - (GRADE * CELULA) / 2];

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
