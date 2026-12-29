// Cada construção de src/data/lugares.js com altura e bioma. Um item por lugar: { lugar, construcoes }
import { LUGARES, lerPlanta } from '../data/lugares.js';
import { alturaDoChao, getTerrainInfoAt } from './terreno.js';

export const CONSTRUCOES = LUGARES.map((lugar) => ({
  lugar,
  construcoes: lerPlanta(lugar).map((c) => ({ ...c, y: alturaDoChao(c.x, c.z), bioma: getTerrainInfoAt(c.x, c.z).biome }))
}));
