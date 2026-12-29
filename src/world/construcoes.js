// Lê as plantas de src/data/lugares.js e devolve cada construção com lugar e tamanho em unidades do mundo.
import { LUGARES, pontoDaPlanta } from '../data/lugares.js';
import { CELULA, alturaDoChao, getTerrainInfoAt } from './terreno.js';

const TIPOS = { C: 'casa', S: 'sobrado', T: 'torre', P: 'poco', B: 'banca' };

export function construcoesDe(lugar) {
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
    lista.push({
      tipo: TIPOS[letra], x, z, y: alturaDoChao(x, z), largura: largura * CELULA, fundo: fundo * CELULA,
      bioma: getTerrainInfoAt(x, z).biome,
      variacao: (lugar.cx + i) * 7 + (lugar.cz + j) * 13 // sempre a mesma casa no mesmo lugar
    });
  }));
  return lista;
}

// Um item por lugar: { lugar, construcoes }
export const CONSTRUCOES = LUGARES.map((lugar) => ({ lugar, construcoes: construcoesDe(lugar) }));
