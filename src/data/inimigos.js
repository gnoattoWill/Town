// bioma: onde vive. modelo: o desenho em src/render/mobs.js.
// preparoMs: tempo em que o inimigo se encolhe antes de avançar. avancoMs: do salto ao impacto.
// ritmo: ms entre um impacto e o próximo. São 3 golpes por ataque, então 2 intervalos. Mínimo em src/data/golpes.js.
export const INIMIGOS = [
  { name: 'Slime Esmeralda', bioma: 'campo', modelo: 'slime', color: 0x10b981, hp: 48, atk: 12, xp: 20, cristais: 1, golpe: { preparoMs: 400, avancoMs: 260, ritmo: [680, 680] } },
  { name: 'Slime Cobalto', bioma: 'campo', modelo: 'slime', color: 0x3b82f6, hp: 58, atk: 15, xp: 26, cristais: 2, golpe: { preparoMs: 400, avancoMs: 260, ritmo: [640, 920] } },
  { name: 'Slime Rubi', bioma: 'campo', modelo: 'slime', color: 0xe11d48, hp: 66, atk: 18, xp: 32, cristais: 3, golpe: { preparoMs: 400, avancoMs: 260, ritmo: [620, 540] } },
  { name: 'Javali Bravo', bioma: 'campo', modelo: 'javali', hp: 62, atk: 16, xp: 28, cristais: 2, golpe: { preparoMs: 560, avancoMs: 200, ritmo: [740, 740] } },

  { name: 'Escorpião Dourado', bioma: 'deserto', modelo: 'escorpiao', hp: 64, atk: 18, xp: 34, cristais: 3, golpe: { preparoMs: 300, avancoMs: 260, ritmo: [560, 820] } },
  { name: 'Cacto Andante', bioma: 'deserto', modelo: 'cacto', hp: 84, atk: 15, xp: 36, cristais: 3, golpe: { preparoMs: 620, avancoMs: 320, ritmo: [840, 600] } },

  { name: 'Lobo Cinzento', bioma: 'floresta', modelo: 'lobo', hp: 62, atk: 20, xp: 36, cristais: 3, golpe: { preparoMs: 280, avancoMs: 220, ritmo: [540, 540] } },
  { name: 'Cogumelo Pulão', bioma: 'floresta', modelo: 'cogumelo', hp: 78, atk: 16, xp: 36, cristais: 3, golpe: { preparoMs: 480, avancoMs: 380, ritmo: [760, 760] } },

  { name: 'Pinguim Bravo', bioma: 'gelo', modelo: 'pinguim', hp: 72, atk: 21, xp: 42, cristais: 4, golpe: { preparoMs: 360, avancoMs: 240, ritmo: [700, 540] } },
  { name: 'Golem de Gelo', bioma: 'gelo', modelo: 'golem', hp: 120, atk: 24, xp: 58, cristais: 5, golpe: { preparoMs: 760, avancoMs: 340, ritmo: [980, 980] } },

  { name: 'Morcego de Brasa', bioma: 'vulcao', modelo: 'morcego', hp: 66, atk: 25, xp: 50, cristais: 4, golpe: { preparoMs: 260, avancoMs: 300, ritmo: [540, 760] } },
  { name: 'Siri de Magma', bioma: 'vulcao', modelo: 'caranguejo', hp: 110, atk: 23, xp: 56, cristais: 5, golpe: { preparoMs: 520, avancoMs: 280, ritmo: [600, 600] } }
];

export const inimigosDoBioma = (bioma) => INIMIGOS.filter((i) => i.bioma === bioma);

// Quantos há na ilha, espalhados por igual
export const TOTAL_DE_INIMIGOS = 64;
