// O mundo é uma ilha dentro de um quadrado, com mar em toda a volta. Funções puras.
import { BIOMAS, CONE } from '../data/biomas.js';
import { blocoDaSala } from '../data/salaDeTestes.js';
import { PONTOS_DE_DESCANSO, RAIO_PLANO } from '../data/descanso.js';

export const GRADE = 160;
export const CELULA = 150 / 64;
export const WORLD_SIZE = GRADE * CELULA; // 375
export const HALF_WORLD = WORLD_SIZE / 2;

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

// As ondas do relevo têm até 150 unidades; as duas lentas abaixo evitam que uma região copie a outra
const ONDA = 150;
function relevo(wx, wz) {
  const u = (wx / ONDA + 0.5) * Math.PI * 2;
  const v = (wz / ONDA + 0.5) * Math.PI * 2;
  const lentas = 0.22 * Math.sin(wx * 0.029) * Math.cos(wz * 0.023 + 0.6) + 0.12 * Math.sin(wz * 0.034 - wx * 0.012);

  const ruido =
    0.38 * Math.sin(u * 2.0 + 0.5) * Math.cos(v * 2.0 - 0.3) +
    0.24 * Math.sin(u * 3.0 - v * 2.0 + 1.1) +
    0.18 * Math.cos(v * 4.0 + u * 1.0) +
    0.1 * Math.sin(u * 5.0 + v * 5.0) +
    lentas;

  // Longe do centro o relevo afunda até virar mar. O contorno ondula, para a costa ter baías e pontas.
  const angulo = Math.atan2(wz, wx);
  const raio = 165 + 8 * Math.sin(angulo * 3 + 0.7) + 6 * Math.sin(angulo * 5 + 2.1) + 4 * Math.sin(angulo * 9);
  const costa = Math.hypot(wx, wz) / raio;
  // Perto da borda da grade o fundo desce de vez, para emendar com o mar aberto
  const borda = Math.max(0, Math.max(Math.abs(wx), Math.abs(wz)) - (HALF_WORLD - 13)) / 10;
  const mergulho = Math.max(0, costa - 0.78) ** 2 * 14 + borda ** 2 * 1.5;
  const h = ruido + 0.1 - mergulho;

  const riverWave = Math.sin(u * 2.0 + 0.8) * 0.18 + Math.cos(u * 1.0 - 0.4) * 0.12;
  const riverDist = Math.abs(Math.sin(v * 1.0 - riverWave * Math.PI));
  // Em algumas regiões os desníveis viram rampa; nas outras ficam em degraus de bloco
  const regiao = Math.sin(u * 3.0 + 1.0) * Math.cos(v * 3.0);
  const comRampas = regiao > -0.2;
  // e nas mais fortes o chão vira platôs, com paredões de dois níveis
  const comPlatos = regiao < -0.35;
  return { h, costa, riverDist, comRampas, comPlatos };
}

// Bioma do centro mais próximo, com a divisa ondulada
function biomaEm(wx, wz) {
  const x = wx + 6 * Math.sin(wz * 0.11) + 3 * Math.sin(wz * 0.27 + 1);
  const z = wz + 6 * Math.sin(wx * 0.1 + 2) + 3 * Math.sin(wx * 0.25);
  let melhor = null;
  let menor = Infinity;
  for (const [nome, b] of Object.entries(BIOMAS)) {
    for (const [bx, bz] of b.centros) {
      const d = Math.hypot(x - bx, z - bz);
      if (d < menor) [melhor, menor] = [nome, d];
    }
  }
  return melhor;
}

function criarCelula(cx, cz) {
  const daSala = blocoDaSala(cx, cz);
  if (daSala) {
    const walkable = daSala.type === 'land' || daSala.type === 'river';
    return { cx, cz, ...daSala, walkable, nivelTerra: Math.max(0, daSala.nivel), costa: 0, rio: false, sala: true, cantos: null, rampa: false };
  }
  const wx = (cx + 0.5) * CELULA - HALF_WORLD;
  const wz = (cz + 0.5) * CELULA - HALF_WORLD;
  const { h, costa, riverDist, comRampas, comPlatos } = relevo(wx, wz);
  const dOrigin = Math.hypot(wx, wz);
  const biome = biomaEm(wx, wz);
  let nivelTerra = Math.max(0, Math.min(4, Math.floor((h + 0.18) / 0.15)));
  if (comPlatos) nivelTerra -= nivelTerra % 2;
  // Em volta do ponto inicial e da fogueira o chão é plano e sobe aos poucos
  nivelTerra = Math.min(nivelTerra, Math.max(0, Math.floor((dOrigin - 11) / CELULA)));

  // As outras fogueiras ficam num pedaço plano, e o chão em volta se ajusta a ele aos poucos
  let plano = dOrigin < 9;
  for (const p of PONTOS_DE_DESCANSO.slice(1)) {
    const d = Math.hypot(wx - p.x, wz - p.z);
    const folga = Math.max(0, Math.ceil((d - RAIO_PLANO) / CELULA));
    nivelTerra = Math.max(p.nivel - folga, Math.min(p.nivel + folga, nivelTerra));
    if (d < RAIO_PLANO) plano = true;
  }

  let type = 'land';
  let nivel = nivelTerra;
  if (plano) {
    // Nem água nem montanha
  } else if (h < -0.18) {
    type = 'ocean';
    nivel = Math.max(NIVEL_MAR_FUNDO, -1 - Math.floor((-0.18 - h) / 0.12));
  } else if (riverDist < 0.055 && h < 0.5 && dOrigin > 7.5) {
    type = 'river';
  } else if (h > 0.56 && dOrigin > 10) {
    type = 'mountain';
    nivel = NIVEL_MONTANHA + Math.min(3, Math.floor((h - 0.56) / 0.07));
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
  const walkable = type === 'land' || type === 'river';
  return { cx, cz, type, biome, walkable, nivel, nivelTerra, comRampas, costa, congelado, rio: riverDist < 0.055, praia: false, cantos: null, rampa: false };
}

const celulas = [];
for (let cz = 0; cz < GRADE; cz++) {
  for (let cx = 0; cx < GRADE; cx++) celulas.push(criarCelula(cx, cz));
}

// Fora da grade é sempre mar fundo
const MAR_ABERTO = {
  cx: -1, cz: -1, type: 'ocean', biome: 'campo', walkable: false, nivel: NIVEL_MAR_FUNDO, nivelTerra: 0,
  comRampas: false, costa: 9, congelado: false, rio: false, praia: false, rampa: false,
  cantos: [NIVEL_MAR_FUNDO, NIVEL_MAR_FUNDO, NIVEL_MAR_FUNDO, NIVEL_MAR_FUNDO]
};
export const celulaEm = (cx, cz) =>
  cx < 0 || cz < 0 || cx >= GRADE || cz >= GRADE ? MAR_ABERTO : celulas[cz * GRADE + cx];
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
  if (c.type !== 'land' || c.nivel !== 0 || c.costa < 0.7) continue;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) if (celulaEm(c.cx + dx, c.cz + dz).type === 'ocean') c.praia = true;
  }
}

// Cantos em níveis, na ordem: noroeste, nordeste, sudeste, sudoeste. Norte é -z.
for (const c of celulas) {
  const n = c.nivel;
  c.cantos = [n, n, n, n];
  if (c.type !== 'land' || !c.comRampas || c.congelado) continue;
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

const indice = (v) => Math.floor((v + HALF_WORLD) / CELULA);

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

// Dois pontos vizinhos se alcançam a pé? Vale para andar, perseguir, atacar e coletar.
export function mesmoAlcance(x1, z1, x2, z2) {
  return Math.abs(alturaDoChao(x1, z1) - alturaDoChao(x2, z2)) <= DEGRAU_MAX;
}

export function podePassar(x1, z1, x2, z2) {
  return getTerrainInfoAt(x2, z2).walkable && mesmoAlcance(x1, z1, x2, z2);
}

// Células a que se chega andando a partir do início. Cristais e slimes só nascem nelas.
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
export const acessivel = (x, z) => acessiveis.has(getTerrainInfoAt(x, z));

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

// Cor do topo do bloco, também usada no minimapa: mais alto, mais claro; mais fundo, mais escuro.
export function createBiomeColor(info, gx, gy) {
  const luz = ((gx + gy) % 2 === 0 ? 5 : -5) + (info.type === 'ocean' ? (info.nivel + 1) * 22 : Math.min(info.nivel, 8) * 5);
  const cor = (r, g, b) => [r + luz, g + luz, b + luz].map((v) => Math.max(0, Math.min(255, v)));
  if (info.type === 'ocean') return cor(40, 118, 220);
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
