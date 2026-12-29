// Onde ficam árvores e cactos. Sempre nos mesmos lugares, no meio de blocos planos.
import { CELULA, GRADE, HALF_WORLD, alturaDoChao, celulaEm, distanciaNoMundo } from './terreno.js';

// Chance de um bloco plano ter uma planta, por bioma
const CHANCE = { campo: 0.1, floresta: 0.3, deserto: 0.09 };
const TIPO = { campo: 'arvore', floresta: 'pinheiro', deserto: 'cacto' };
export const CLAREIRA = 13; // em volta do ponto inicial e da fogueira

function sorteio(cx, cz, semente) {
  const n = Math.sin(cx * 127.1 + cz * 311.7 + semente * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export const DECORACOES = [];
for (let cz = 0; cz < GRADE; cz++) {
  for (let cx = 0; cx < GRADE; cx++) {
    const c = celulaEm(cx, cz);
    if (c.type !== 'land' || c.rampa || c.praia || sorteio(cx, cz, 1) >= CHANCE[c.biome]) continue;
    const x = (cx + 0.5) * CELULA - HALF_WORLD;
    const z = (cz + 0.5) * CELULA - HALF_WORLD;
    if (distanciaNoMundo(x, z, 0, 0) < CLAREIRA) continue;
    DECORACOES.push({
      tipo: TIPO[c.biome],
      x,
      z,
      y: alturaDoChao(x, z),
      giro: sorteio(cx, cz, 2) * Math.PI * 2,
      escala: 0.8 + sorteio(cx, cz, 3) * 0.4
    });
  }
}
