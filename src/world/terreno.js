// O mundo é uma ilha dentro de um quadrado, com mar em toda a volta. Funções puras.
import { BIOMAS, CONE } from '../data/biomas.js';
import { blocoDaSala } from '../data/salaDeTestes.js';
import { CELULA, ESTRADAS, LUGARES, RIOS, TIPOS, pontoDaPlanta } from '../data/lugares.js';
import { INICIO_DE_DENTRO, chaveDe, montarInteriores } from './interiores.js';
import { espalhar, nivelar, suavizar } from './caminhos.js';

export { CELULA };

export const GRADE = 160;
export const WORLD_SIZE = GRADE * CELULA; // 375
export const HALF_WORLD = WORLD_SIZE / 2;
const indice = (v) => Math.floor((v + HALF_WORLD) / CELULA);

export const distanciaNoMundo = (x1, z1, x2, z2) => Math.hypot(x1 - x2, z1 - z2);

// ------------------------------------------------------------
// Blocos: o mundo é uma grade de 160 x 160 células. Cada uma tem um nível inteiro de altura
// e pode ser rampa, quando algum canto sobe até o nível da vizinha.
// ------------------------------------------------------------
export const ALTURA_NIVEL = 0.7;
// Quanto a água fica abaixo da margem, em níveis
export const FOLGA_AGUA = 0.35;
// Degrau que se sobe ou desce andando. Dois níveis já é paredão.
const DEGRAU_MAX = ALTURA_NIVEL * 1.3;

const NIVEL_MONTANHA = 6;
export const NIVEL_MAR_FUNDO = -4;

// Ruído suave de -1 a 1: um valor por ponto de uma grade larga, misturado entre eles
function ruido(x, z, semente) {
  const valor = (i, j) => {
    let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(semente, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (((n ^ (n >>> 16)) >>> 0) / 4294967295) * 2 - 1;
  };
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const suave = (t) => t * t * (3 - 2 * t);
  const [u, v] = [suave(x - i), suave(z - j)];
  const cima = valor(i, j) * (1 - u) + valor(i + 1, j) * u;
  const baixo = valor(i, j + 1) * (1 - u) + valor(i + 1, j + 1) * u;
  return cima * (1 - v) + baixo * v;
}

// Bioma do centro mais próximo, com a divisa ondulada. divisa: 0 em cima da fronteira, cresce para dentro.
function biomaEm(wx, wz) {
  const x = wx + 6 * Math.sin(wz * 0.11) + 3 * Math.sin(wz * 0.27 + 1);
  const z = wz + 6 * Math.sin(wx * 0.1 + 2) + 3 * Math.sin(wx * 0.25);
  const perto = Object.entries(BIOMAS)
    .map(([nome, b]) => [nome, Math.min(...b.centros.map(([bx, bz]) => Math.hypot(x - bx, z - bz)))])
    .sort((a, b) => a[1] - b[1]);
  return { biome: perto[0][0], divisa: perto[1][1] - perto[0][1] };
}

function relevo(wx, wz, divisa) {
  const colinas = 0.62 * ruido(wx / 38, wz / 38, 1) + 0.26 * ruido(wx / 17, wz / 17, 2) + 0.1 * ruido(wx / 8, wz / 8, 3);
  // Serras acompanham a divisa entre os biomas, com falhas por onde se passa
  const serra = Math.max(0, 1 - divisa / 17) * Math.max(0, ruido(wx / 24, wz / 24, 4) + 0.35) * 0.75;
  // Longe do centro o relevo afunda até virar mar, com baías e pontas
  const angulo = Math.atan2(wz, wx);
  const raio = 163 + 9 * Math.sin(angulo * 2 + 2.4) + 7 * Math.sin(angulo * 5 + 0.4) + 5 * Math.sin(angulo * 8 + 1) + 10 * ruido(wx / 30, wz / 30, 5);
  const costa = Math.hypot(wx, wz) / raio;
  // Perto da borda da grade o fundo desce de vez, para emendar com o mar aberto
  const borda = Math.max(0, Math.max(Math.abs(wx), Math.abs(wz)) - (HALF_WORLD - 13)) / 10;
  const mergulho = Math.max(0, costa - 0.8) ** 2 * 18 + borda ** 2 * 1.5;
  const h = 0.17 + colinas * 0.85 + serra - mergulho;
  // Em algumas regiões os desníveis viram rampa; nas outras ficam em degraus de bloco
  const regiao = ruido(wx / 30, wz / 30, 6);
  return { h, costa, comRampas: regiao > -0.25, comPlatos: regiao < -0.45 };
}
const nivelNatural = (h) => Math.max(0, Math.min(4, Math.floor((h + 0.18) / 0.15)));

// ------------------------------------------------------------
// Cidades, vilas, casas, estradas e rios (src/data/lugares.js)
// ------------------------------------------------------------
const nivelEm = (x, z) => nivelNatural(relevo(x, z, biomaEm(x, z).divisa).h);
const noMeio = (l) => pontoDaPlanta(l, (l.planta[0].length - 1) / 2, (l.planta.length - 1) / 2);
const planos = LUGARES.map((l) => ({ ...l, nivel: l.nivel ?? Math.min(3, nivelEm(...noMeio(l))) }));

// Em quantos blocos a célula está fora do lugar; 0 dentro dele
const foraDoLugar = (l, cx, cz) =>
  Math.max(l.cx - cx, cx - (l.cx + l.planta[0].length - 1), l.cz - cz, cz - (l.cz + l.planta.length - 1), 0);

const LARGURA_ESTRADA = 1.75; // do meio à beira
const LARGURA_RIO = 2.1;
const ALCANCE_ESTRADA = 7; // em blocos: até onde o terreno se ajusta à estrada
const estradas = espalhar(ESTRADAS.map((linha) => {
  const pontos = suavizar(linha);
  const naPonta = ([x, z]) => {
    const [cx, cz] = [indice(x), indice(z)];
    return planos.reduce((m, l) => (foraDoLugar(l, cx, cz) < foraDoLugar(m, cx, cz) ? l : m)).nivel;
  };
  const naturais = pontos.map(([x, z]) => nivelEm(x, z));
  return { pontos, valores: nivelar(naturais, naPonta(pontos[0]), naPonta(pontos[pontos.length - 1]), 0.2) };
}), GRADE, CELULA, ALCANCE_ESTRADA);
const rios = espalhar(RIOS.map((linha) => ({
  pontos: suavizar(linha).map(([x, z]) => [x + 5 * ruido(z / 14, x / 40, 7), z + 5 * ruido(x / 14, z / 40, 8)])
})), GRADE, CELULA, 2);

// Aplica a letra da planta na célula
const PISOS = { '=': 'rua', ':': 'praca', '#': 'muro', '~': 'lago', U: 'bau', ...Object.fromEntries(Object.keys(TIPOS).map((l) => [l, 'casa'])) };

function criarCelula(cx, cz) {
  const daSala = blocoDaSala(cx, cz);
  if (daSala) {
    const walkable = daSala.type === 'land' || daSala.type === 'river';
    return { cx, cz, ...daSala, walkable, nivelTerra: Math.max(0, daSala.nivel), costa: 0, rio: false, sala: true, cantos: null, rampa: false, piso: null, lugar: null };
  }
  const wx = (cx + 0.5) * CELULA - HALF_WORLD;
  const wz = (cz + 0.5) * CELULA - HALF_WORLD;
  const { biome, divisa } = biomaEm(wx, wz);
  const { h, costa, comRampas, comPlatos } = relevo(wx, wz, divisa);
  const k = cz * GRADE + cx;
  let nivelTerra = nivelNatural(h);
  if (comPlatos) nivelTerra -= nivelTerra % 2;

  // O terreno se ajusta aos poucos à altura da estrada e, por último, à dos lugares
  const daEstrada = estradas.distancia[k];
  const ajustar = (nivel, folga) => { nivelTerra = Math.max(nivel - folga, Math.min(nivel + folga, nivelTerra)); };
  if (daEstrada < ALCANCE_ESTRADA * CELULA) ajustar(estradas.valor[k], Math.max(0, Math.ceil((daEstrada - LARGURA_ESTRADA) / CELULA)));
  let lugar = null;
  let letra = null;
  let emVolta = false; // encostado em um lugar: sem água nem montanha
  for (const l of planos) {
    const fora = foraDoLugar(l, cx, cz);
    ajustar(l.nivel, Math.max(0, fora - 1));
    if (fora === 0) {
      lugar = l;
      letra = l.planta[cz - l.cz][cx - l.cx];
    }
    if (fora <= 1) emVolta = true;
  }

  const rio = rios.distancia[k] < LARGURA_RIO && !emVolta && h > -0.18;
  const estrada = daEstrada < LARGURA_ESTRADA && !lugar;
  let piso = lugar ? PISOS[letra] ?? null : estrada ? 'estrada' : null;
  let type = 'land';
  let nivel = nivelTerra;
  if (emVolta || estrada) {
    if (estrada && !emVolta && (rio || h < -0.18)) piso = 'ponte';
  } else if (h < -0.18) {
    type = 'ocean';
    nivel = Math.max(NIVEL_MAR_FUNDO, -1 - Math.floor((-0.18 - h) / 0.12));
  } else if (rio) {
    type = 'river';
  } else if (h > 0.6 && daEstrada > LARGURA_ESTRADA + CELULA) {
    type = 'mountain';
    nivel = NIVEL_MONTANHA + Math.min(3, Math.floor((h - 0.6) / 0.09));
  }
  // No gelo, lagos e rios congelam: viram chão liso. No vulcão, viram lava, que bloqueia.
  const interior = type === 'river' || (type === 'ocean' && costa < 0.8);
  let congelado = false;
  if (interior && biome === 'gelo') {
    if (type === 'ocean') nivel = 0;
    type = 'land';
    congelado = true;
  } else if (interior && biome === 'vulcao') {
    // De tempos em tempos a lava do rio endureceu e dá passagem
    if (type === 'river' && Math.sin(wx * 0.33) > 0.55) type = 'land';
    else type = 'lava';
    if (nivel < 0) nivel = -1;
  }
  const doCone = Math.hypot(wx - CONE.x, wz - CONE.z);
  if (doCone < CONE.raio) {
    const escorre = Math.abs(Math.sin(Math.atan2(wz - CONE.z, wx - CONE.x) * 1.5 + 0.8)) < 0.13;
    congelado = false;
    type = doCone < CONE.cratera || escorre ? 'lava' : 'mountain';
    nivel = NIVEL_MONTANHA - 2 + Math.floor((CONE.raio - Math.max(doCone, CONE.cratera)) / 1.9);
    if (doCone < CONE.cratera) nivel -= 2;
  }
  if (piso === 'muro') {
    type = 'mountain';
    nivel = nivelTerra + 2;
  } else if (piso === 'lago') type = 'river';
  const walkable = (type === 'land' || type === 'river') && piso !== 'casa' && piso !== 'bau';
  return {
    cx, cz, type, biome, walkable, nivel, nivelTerra, comRampas, costa, congelado, rio: rio || piso === 'lago', praia: false, cantos: null, rampa: false,
    piso, lugar, comPlanta: letra === 'a'
  };
}

const celulas = [];
for (let cz = 0; cz < GRADE; cz++) {
  for (let cx = 0; cx < GRADE; cx++) celulas.push(criarCelula(cx, cz));
}

// Fora da grade é sempre mar fundo
const MAR_ABERTO = {
  cx: -1, cz: -1, piso: null, lugar: null, type: 'ocean', biome: 'campo', walkable: false, nivel: NIVEL_MAR_FUNDO, nivelTerra: 0,
  comRampas: false, costa: 9, congelado: false, rio: false, praia: false, rampa: false,
  cantos: [NIVEL_MAR_FUNDO, NIVEL_MAR_FUNDO, NIVEL_MAR_FUNDO, NIVEL_MAR_FUNDO]
};
// Lado de dentro das casas, cavernas e masmorras: outra grade, longe da ilha
const dentro = montarInteriores((x, z) => celulas[indice(z) * GRADE + indice(x)].biome);
export const INTERIORES = dentro.lista;
const NADA = { ...MAR_ABERTO, type: 'land', nivel: 0, cantos: [0, 0, 0, 0] };
export const celulaEm = (cx, cz) =>
  cx >= INICIO_DE_DENTRO ? dentro.celulas.get(chaveDe(cx, cz)) ?? NADA : cx < 0 || cz < 0 || cx >= GRADE || cz >= GRADE ? MAR_ABERTO : celulas[cz * GRADE + cx];
export const temAgua = (c) => c.type === 'ocean' || c.type === 'river';

// O leito do rio fica um nível abaixo da margem mais baixa, para a água nunca sobrar de lado.
for (const c of celulas) {
  const lavaDoRio = c.type === 'lava' && c.rio && c.nivel >= 0 && c.nivel === c.nivelTerra;
  const rioCongelado = c.congelado && c.rio;
  if (c.type !== 'river' && !lavaDoRio && !rioCongelado) continue;
  let margem = c.nivelTerra;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) margem = Math.min(margem, celulaEm(c.cx + dx, c.cz + dz).nivelTerra);
  }
  c.nivel = rioCongelado ? margem : margem - 1;
}

// Praia: chão baixo encostado no mar aberto
for (const c of celulas) {
  if (c.type !== 'land' || c.nivel !== 0 || c.costa < 0.7 || c.piso) continue;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) if (celulaEm(c.cx + dx, c.cz + dz).type === 'ocean') c.praia = true;
  }
}

// Cantos em níveis, na ordem: noroeste, nordeste, sudeste, sudoeste. Norte é -z.
for (const c of celulas) {
  const n = c.nivel;
  c.cantos = [n, n, n, n];
  if (c.type !== 'land' || !(c.comRampas || c.piso === 'estrada') || c.congelado || c.lugar) continue;
  const alta = (dx, dz) => {
    const v = celulaEm(c.cx + dx, c.cz + dz);
    return v.type === 'land' && v.nivel === n + 1;
  };
  const [N, L, S, O] = [alta(0, -1), alta(1, 0), alta(0, 1), alta(-1, 0)];
  const sobe = [N || O || alta(-1, -1), N || L || alta(1, -1), S || L || alta(1, 1), S || O || alta(-1, 1)];
  const quantos = sobe.filter(Boolean).length;
  const emSela = quantos === 2 && sobe[0] === sobe[2];
  if (quantos === 0 || quantos === 4 || emSela) continue;
  c.cantos = sobe.map((s) => (s ? n + 1 : n));
  c.rampa = true;
}

export function getTerrainInfoAt(x, z) {
  return celulaEm(indice(x), indice(z));
}

// Qual diagonal divide o topo em dois triângulos. O desenho e a altura usam a mesma.
export const diagonalNoroeste = ([no, , se]) => no === se;

// Altura do chão em unidades do mundo. No rio, é a altura do leito.
export function alturaDoChao(x, z) {
  const c = getTerrainInfoAt(x, z);
  const [no, ne, se, so] = c.cantos;
  const fx = (x + HALF_WORLD) / CELULA - c.cx;
  const fz = (z + HALF_WORLD) / CELULA - c.cz;
  let h;
  if (diagonalNoroeste(c.cantos)) {
    h = fx >= fz ? no + (ne - no) * fx + (se - ne) * fz : no + (so - no) * fz + (se - so) * fx;
  } else {
    h = fx + fz <= 1 ? no + (ne - no) * fx + (so - no) * fz : se + (so - se) * (1 - fx) + (ne - se) * (1 - fz);
  }
  return h * ALTURA_NIVEL;
}

// Dois pontos vizinhos se alcançam a pé? Vale para andar, perseguir e atacar.
export function mesmoAlcance(x1, z1, x2, z2) {
  return Math.abs(alturaDoChao(x1, z1) - alturaDoChao(x2, z2)) <= DEGRAU_MAX;
}

export function podePassar(x1, z1, x2, z2) {
  return getTerrainInfoAt(x2, z2).walkable && mesmoAlcance(x1, z1, x2, z2);
}

// Células a que se chega andando a partir do início. Inimigos só nascem nelas.
const acessiveis = new Set();
{
  const centro = (i) => (i + 0.5) * CELULA - HALF_WORLD;
  const fila = [getTerrainInfoAt(0, 0)];
  acessiveis.add(fila[0]);
  while (fila.length) {
    const c = fila.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const v = celulaEm(c.cx + dx, c.cz + dz);
      if (acessiveis.has(v)) continue;
      const bx = centro(c.cx) + (dx * CELULA) / 2;
      const bz = centro(c.cz) + (dz * CELULA) / 2;
      // Atravessa a divisa bem no meio dela
      if (!podePassar(bx - dx * 0.01, bz - dz * 0.01, bx + dx * 0.01, bz + dz * 0.01)) continue;
      acessiveis.add(v);
      fila.push(v);
    }
  }
}
export function acessivel(x, z) {
  const c = getTerrainInfoAt(x, z);
  return c.dentro ? c.walkable : acessiveis.has(c);
}

// Dá para ir em linha reta de um ponto a outro? Lá dentro, ninguém vê nem ataca através da parede.
export function caminhoLivre(x1, z1, x2, z2) {
  const passos = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.5);
  for (let i = 1; i <= passos; i++) {
    const [a, b] = [(i - 1) / passos, i / passos];
    if (!podePassar(x1 + (x2 - x1) * a, z1 + (z2 - z1) * a, x1 + (x2 - x1) * b, z1 + (z2 - z1) * b)) return false;
  }
  return true;
}

// Inclinação (altura ÷ distância) que a câmera precisa, olhando de +z, para o relevo não tapar o jogador.
const INCLINACAO_MAX = 1.5;
export function inclinacaoParaVer(x, z, curvatura) {
  const olhos = alturaDoChao(x, z) + 0.7;
  let maior = 0;
  for (let d = 0.6; d <= 15; d += 0.6) {
    const h = alturaDoChao(x, z + d) - d * d * curvatura;
    maior = Math.max(maior, (h - olhos) / d);
  }
  return Math.min(INCLINACAO_MAX, maior);
}

// Altura mostrada de quem anda: acompanha as rampas e dá um pulinho nos degraus.
const PULO_S = 0.2;
export function criarPasso() {
  return { y: 0, alvo: 0, de: 0, t: 1 };
}
export function acompanharChao(passo, alvo, dt) {
  if (Math.abs(alvo - passo.alvo) > ALTURA_NIVEL * 0.6) {
    passo.de = passo.y;
    passo.t = 0;
  }
  passo.alvo = alvo;
  passo.t = Math.min(1, passo.t + dt / PULO_S);
  passo.y = passo.t < 1 ? passo.de + (alvo - passo.de) * passo.t + Math.sin(passo.t * Math.PI) * 0.3 : alvo;
  return passo.y;
}

// casa: cor do telhado, só para os mapas; no chão de verdade ela fica sobre a cor da rua
const CORES_DO_PISO = {
  estrada: { campo: [168, 134, 88], deserto: [150, 112, 66], floresta: [124, 98, 62], gelo: [150, 140, 128], vulcao: [112, 92, 82] },
  rua: { campo: [132, 124, 108], deserto: [160, 118, 70], floresta: [116, 98, 68], gelo: [122, 118, 114], vulcao: [96, 84, 82] },
  praca: { campo: [152, 142, 122], deserto: [178, 140, 90], floresta: [132, 114, 82], gelo: [138, 134, 130], vulcao: [112, 98, 94] },
  casa: { campo: [176, 74, 52], deserto: [214, 170, 112], floresta: [112, 72, 40], gelo: [96, 112, 140], vulcao: [104, 46, 40] }
};
// Cor do topo do bloco, também usada no minimapa: mais alto, mais claro; mais fundo, mais escuro.
export function createBiomeColor(info, gx, gy, noMapa = false) {
  const luz = ((gx + gy) % 2 === 0 ? 5 : -5) + (info.type === 'ocean' ? (info.nivel + 1) * 22 : Math.min(info.nivel, 8) * 5);
  const cor = (r, g, b) => [r + luz, g + luz, b + luz].map((v) => Math.max(0, Math.min(255, v)));
  if (info.type === 'ocean') return cor(40, 118, 220);
  if (info.piso === 'ponte') return cor(134, 92, 54);
  if (info.piso === 'muro') return cor(122, 126, 134);
  const piso = CORES_DO_PISO[info.piso === 'casa' && !noMapa ? 'rua' : info.piso];
  if (info.type !== 'river' && piso) return cor(...piso[info.biome]);
  if (info.type === 'river') return cor(56, 178, 240);
  if (info.type === 'lava') return cor(228, 84 + ((gx * 7 + gy * 5) % 4) * 14, 16);
  if (info.congelado) return cor(92, 152, 192);
  if (info.type === 'mountain') {
    if (info.biome === 'gelo') return cor(112, 126, 146);
    if (info.biome === 'vulcao') return cor(34, 26, 30);
    return info.nivel >= NIVEL_MONTANHA + 2 ? cor(80, 87, 98) : cor(62, 70, 82);
  }
  if (info.biome === 'gelo') return cor(136, 150, 168);
  if (info.biome === 'vulcao') return cor(70, 57, 60);
  if (info.praia || info.biome === 'deserto') return cor(178, 146, 82);
  if (info.biome === 'floresta') return cor(26, 110, 48);
  return cor(72, 154, 62);
}

// Topo mais alto da ilha, com uma planta em cima: o que ainda pode aparecer além do horizonte
export const TOPO_DA_ILHA = celulas.reduce((m, c) => Math.max(m, c.nivel + (c.rampa ? 1 : 0)), 0) * ALTURA_NIVEL + 1;
