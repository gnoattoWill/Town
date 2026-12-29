// Leitura das músicas escritas em src/data/musicas.js. Funções puras.

const SEMITONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// 'A4' = 440 Hz. Aceita sustenido: 'G#4'.
export function frequencia(nota) {
  const m = /^([A-G])(#?)(\d)$/.exec(nota);
  if (!m) throw new Error(`Nota inválida: ${nota}`);
  const midi = SEMITONS[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * 2 ** ((midi - 69) / 12);
}

// Texto com notas separadas por espaço; '.' é silêncio e '|' só ajuda a ler os compassos.
export function lerNotas(texto) {
  return texto.split(/\s+/).filter((t) => t && t !== '|').map((t) => (t === '.' ? null : t));
}

// Cada passo é uma colcheia.
export const segundosPorPasso = (bpm) => 30 / bpm;
