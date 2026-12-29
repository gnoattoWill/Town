// Mapa em baixa resolução: cada pixel representa um quadrado de blocos.
import { GRADE, celulaEm, createBiomeColor } from './terreno.js';

const chave = (c) => `${c.biome} ${c.type} ${c.praia ? 'praia' : ''} ${c.congelado ? 'gelo' : ''} ${c.piso ?? ''}`;

// Escolhe a célula que representa o quadrado: o chão mais comum. No empate ganha a água, para o rio não sumir.
export function celulaDoPixel(px, py, blocos) {
  const grupos = new Map();
  for (let j = 0; j < blocos; j++) {
    for (let i = 0; i < blocos; i++) {
      const c = celulaEm(px * blocos + i, py * blocos + j);
      const g = grupos.get(chave(c)) ?? { celula: c, votos: c.type === 'river' ? 0.5 : 0 };
      g.votos++;
      grupos.set(chave(c), g);
    }
  }
  return [...grupos.values()].reduce((m, g) => (g.votos > m.votos ? g : m)).celula;
}

// Devolve { lado, cores }: uma cor [r, g, b] lisa por pixel, linha por linha.
export function mapaReduzido(blocos) {
  const lado = GRADE / blocos;
  const cores = [];
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) cores.push(createBiomeColor(celulaDoPixel(x, y, blocos), 0, 0, true));
  }
  return { lado, cores };
}
