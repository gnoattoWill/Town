// Onde ficam árvores e cactos. Sempre nos mesmos lugares, no meio de blocos planos.
import { BIOMAS } from '../data/biomas.js';
import { PONTOS_DE_DESCANSO, RAIO_PLANO } from '../data/descanso.js';
import { CELULA, GRADE, HALF_WORLD, alturaDoChao, celulaEm, distanciaNoMundo } from './terreno.js';

export const CLAREIRA = 13; // em volta do ponto inicial

function sorteio(cx, cz, semente) {
  const n = Math.sin(cx * 127.1 + cz * 311.7 + semente * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export const DECORACOES = [];
for (let cz = 0; cz < GRADE; cz++) {
  for (let cx = 0; cx < GRADE; cx++) {
    const c = celulaEm(cx, cz);
    if (c.type !== 'land' || c.rampa || c.praia || c.congelado || c.sala || sorteio(cx, cz, 1) >= BIOMAS[c.biome].chance) continue;
    const x = (cx + 0.5) * CELULA - HALF_WORLD;
    const z = (cz + 0.5) * CELULA - HALF_WORLD;
    if (distanciaNoMundo(x, z, 0, 0) < CLAREIRA) continue;
    if (PONTOS_DE_DESCANSO.some((p) => distanciaNoMundo(x, z, p.x, p.z) < RAIO_PLANO)) continue;
    DECORACOES.push({
      tipo: BIOMAS[c.biome].planta,
      x,
      z,
      y: alturaDoChao(x, z),
      giro: sorteio(cx, cz, 2) * Math.PI * 2,
      escala: 0.8 + sorteio(cx, cz, 3) * 0.4
    });
  }
}

// Separa as plantas em volta de um ponto: perto (com sombra) e longe (só a silhueta).
// O resto está atrás da câmera ou já escondido pela curva do mundo, mesmo na curvatura mínima.
export const ALCANCE_FRENTE = 145;
const ALCANCE_ATRAS = 48;
const ALCANCE_LADO = 135;
const ALCANCE_SOMBRA = 36;
export function plantasEmVolta(px, pz) {
  const perto = [];
  const longe = [];
  for (const d of DECORACOES) {
    const dx = Math.abs(d.x - px);
    const dz = d.z - pz;
    if (dx > ALCANCE_LADO || dz < -ALCANCE_FRENTE || dz > ALCANCE_ATRAS) continue;
    (Math.hypot(dx, dz) < ALCANCE_SOMBRA ? perto : longe).push(d);
  }
  return { perto, longe };
}
