// Chão da debug room, lido da planta em src/data/sala.js. Funções puras.
import { SALA } from '../data/sala.js';

export const BLOCO = 150 / 64;
export const LADO = SALA.planta.length; // a sala é quadrada, em blocos
export const MEIA_SALA = (LADO * BLOCO) / 2;
const FOLGA = 0.5; // distância entre o corpo e a parede
const TIPOS = { '=': 'river', '~': 'ocean', '^': 'mountain' };

// Centro do bloco na coluna i e linha j
export const centro = (i, j) => [(i + 0.5) * BLOCO - MEIA_SALA, (j + 0.5) * BLOCO - MEIA_SALA];

// Onde está uma letra da planta: lista de { x, z, i, j }
export function acharNaPlanta(letra) {
  return SALA.planta.flatMap((linha, j) =>
    [...linha].flatMap((l, i) => {
      const [x, z] = centro(i, j);
      return l === letra ? [{ x, z, i, j }] : [];
    })
  );
}

export function getTerrainInfoAt(x, z) {
  const noLimite = (v) => Math.max(0, Math.min(LADO - 1, Math.floor((v + MEIA_SALA) / BLOCO)));
  const i = noLimite(x);
  const type = TIPOS[SALA.planta[noLimite(z)][i]] ?? 'land';
  const dentro = Math.max(Math.abs(x), Math.abs(z)) <= MEIA_SALA - FOLGA;
  return {
    type,
    biome: SALA.biomas[Math.floor((i * SALA.biomas.length) / LADO)],
    walkable: dentro && type !== 'ocean' && type !== 'mountain'
  };
}

export function createBiomeColor(info, gx, gy) {
  const checker = (gx + gy) % 2 === 0 ? 5 : -5;
  if (info.type === 'ocean') return [28 + checker, 98 + checker, 212 + checker];
  if (info.type === 'river') return [56 + checker, 178 + checker, 240 + checker];
  if (info.type === 'mountain') return [116 + checker, 126 + checker, 138 + checker];
  if (info.biome === 'deserto') return [234 + checker, 200 + checker, 120 + checker];
  if (info.biome === 'floresta') return [34 + checker, 122 + checker, 56 + checker];
  return [94 + checker, 186 + checker, 82 + checker];
}
