// Medidas da debug room, lidas da planta em src/data/sala.js. Funções puras.
import { SALA } from '../data/sala.js';

export const BLOCO = 150 / 64;
export const LADO = SALA.planta.length; // a sala é quadrada, em blocos
export const MEIA_SALA = (LADO * BLOCO) / 2;
const FOLGA = 0.5; // o jogador para um pouco antes da beirada

// Onde está uma letra da planta: lista de { x, z }, no centro do bloco
export function acharNaPlanta(letra) {
  const meio = (n) => (n + 0.5) * BLOCO - MEIA_SALA;
  return SALA.planta.flatMap((linha, j) => [...linha].flatMap((l, i) => (l === letra ? [{ x: meio(i), z: meio(j) }] : [])));
}

export const podeAndar = (x, z) => Math.max(Math.abs(x), Math.abs(z)) <= MEIA_SALA - FOLGA;
