// Mundo em forma de rosca: sair por um lado entra pelo outro. Funções puras.

export const WORLD_SIZE = 150;
export const HALF_WORLD = WORLD_SIZE / 2;

export function wrapCoord(v) {
  let r = (v + HALF_WORLD) % WORLD_SIZE;
  if (r < 0) r += WORLD_SIZE;
  return r - HALF_WORLD;
}

export function wrapRelativeCoord(val, playerVal, size = WORLD_SIZE) {
  const half = size / 2;
  let d = val - playerVal;
  while (d > half) d -= size;
  while (d < -half) d += size;
  return playerVal + d;
}

// Menor distância entre dois pontos, contando a passagem pela borda.
export function distanciaNoMundo(x1, z1, x2, z2) {
  return Math.hypot(wrapRelativeCoord(x1, x2) - x2, wrapRelativeCoord(z1, z2) - z2);
}

// ------------------------------------------------------------
// Blocos: o mundo é uma grade de 64 x 64 células. Cada uma tem um nível inteiro de altura
// e pode ser rampa, quando algum canto sobe até o nível da vizinha.
// ------------------------------------------------------------
export const GRADE = 64;
export const CELULA = WORLD_SIZE / GRADE;
export const ALTURA_NIVEL = 0.7;
// Quanto a água fica abaixo da margem, em níveis
export const FOLGA_AGUA = 0.35;
// Degrau que se sobe ou desce andando. Dois níveis já é paredão.
const DEGRAU_MAX = ALTURA_NIVEL * 1.3;

const NIVEL_MONTANHA = 6;

function relevo(wx, wz) {
  const u = ((wx + HALF_WORLD) / WORLD_SIZE) * Math.PI * 2;
  const v = ((wz + HALF_WORLD) / WORLD_SIZE) * Math.PI * 2;

  // Ruído periódico para emendar perfeitamente nas bordas
  const h =
    0.38 * Math.sin(u * 2.0 + 0.5) * Math.cos(v * 2.0 - 0.3) +
    0.24 * Math.sin(u * 3.0 - v * 2.0 + 1.1) +
    0.18 * Math.cos(v * 4.0 + u * 1.0) +
    0.1 * Math.sin(u * 5.0 + v * 5.0);

  const riverWave = Math.sin(u * 2.0 + 0.8) * 0.18 + Math.cos(u * 1.0 - 0.4) * 0.12;
  const riverDist = Math.abs(Math.sin(v * 1.0 - riverWave * Math.PI));
  // Em algumas regiões os desníveis viram rampa; nas outras ficam em degraus de bloco
  const regiao = Math.sin(u * 3.0 + 1.0) * Math.cos(v * 3.0);
  const comRampas = regiao > -0.2;
  // e nas mais fortes o chão vira platôs, com paredões de dois níveis
  const comPlatos = regiao < -0.35;
  return { h, riverDist, comRampas, comPlatos };
}

function criarCelula(cx, cz) {
  const wx = (cx + 0.5) * CELULA - HALF_WORLD;
  const wz = (cz + 0.5) * CELULA - HALF_WORLD;
  const { h, riverDist, comRampas, comPlatos } = relevo(wx, wz);
  const dOrigin = Math.hypot(wx, wz);
  const biome = wx < -25 ? 'deserto' : wx > 25 ? 'floresta' : 'campo';
  let nivelTerra = Math.max(0, Math.min(4, Math.floor((h + 0.18) / 0.15)));
  if (comPlatos) nivelTerra -= nivelTerra % 2;
  // Em volta do ponto inicial e da fogueira o chão é plano e sobe aos poucos
  nivelTerra = Math.min(nivelTerra, Math.max(0, Math.floor((dOrigin - 11) / CELULA)));

  let type = 'land';
  let nivel = nivelTerra;
  if (h < -0.18 && dOrigin > 9) {
    type = 'ocean';
    nivel = Math.max(-4, -1 - Math.floor((-0.18 - h) / 0.12));
  } else if (riverDist < 0.055 && h < 0.5 && dOrigin > 7.5) {
    type = 'river';
  } else if (h > 0.56 && dOrigin > 10) {
    type = 'mountain';
    nivel = NIVEL_MONTANHA + Math.floor((h - 0.56) / 0.05);
  }
  const walkable = type === 'land' || type === 'river';
  return { cx, cz, type, biome, walkable, nivel, nivelTerra, comRampas, cantos: null, rampa: false };
}

const celulas = [];
for (let cz = 0; cz < GRADE; cz++) {
  for (let cx = 0; cx < GRADE; cx++) celulas.push(criarCelula(cx, cz));
}

const volta = (i) => ((i % GRADE) + GRADE) % GRADE;
export const celulaEm = (cx, cz) => celulas[volta(cz) * GRADE + volta(cx)];
export const temAgua = (c) => c.type === 'ocean' || c.type === 'river';

// O leito do rio fica um nível abaixo da margem mais baixa, para a água nunca sobrar de lado.
for (const c of celulas) {
  if (c.type !== 'river') continue;
  let margem = c.nivelTerra;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) margem = Math.min(margem, celulaEm(c.cx + dx, c.cz + dz).nivelTerra);
  }
  c.nivel = margem - 1;
}

// Cantos em níveis, na ordem: noroeste, nordeste, sudeste, sudoeste. Norte é -z.
for (const c of celulas) {
  const n = c.nivel;
  c.cantos = [n, n, n, n];
  if (c.type !== 'land' || !c.comRampas) continue;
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

const indice = (v) => Math.min(GRADE - 1, Math.floor((wrapCoord(v) + HALF_WORLD) / CELULA));

export function getTerrainInfoAt(x, z) {
  return celulaEm(indice(x), indice(z));
}

// Qual diagonal divide o topo em dois triângulos. O desenho e a altura usam a mesma.
export const diagonalNoroeste = ([no, , se]) => no === se;

// Altura do chão em unidades do mundo. No rio, é a altura do leito.
export function alturaDoChao(x, z) {
  const c = getTerrainInfoAt(x, z);
  const [no, ne, se, so] = c.cantos;
  const fx = (wrapCoord(x) + HALF_WORLD) / CELULA - c.cx;
  const fz = (wrapCoord(z) + HALF_WORLD) / CELULA - c.cz;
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
  const luz = ((gx + gy) % 2 === 0 ? 5 : -5) + (info.type === 'ocean' ? (info.nivel + 1) * 22 : info.nivel * 5);
  const cor = (r, g, b) => [r + luz, g + luz, b + luz].map((v) => Math.max(0, Math.min(255, v)));
  if (info.type === 'ocean') return cor(40, 118, 220);
  if (info.type === 'river') return cor(56, 178, 240);
  if (info.type === 'mountain') {
    return info.nivel >= NIVEL_MONTANHA + 2 ? cor(112, 118, 128) : cor(62, 70, 82);
  }
  if (info.biome === 'deserto') return cor(178, 146, 82);
  if (info.biome === 'floresta') return cor(26, 110, 48);
  return cor(72, 154, 62);
}
