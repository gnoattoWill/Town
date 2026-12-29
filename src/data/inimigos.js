// bioma: onde vive. modelo: o desenho em src/render/mobs.js.
// preparoMs: tempo em que o inimigo se encolhe antes de avançar. avancoMs: do salto ao impacto.
// ritmo: ms do primeiro impacto ao segundo. Vazio: inimigo fraco, um golpe só (ver src/data/golpes.js).
// elemento: do golpe dele. afinidades: como reage a cada elemento; o que não está anotado é normal.
export const INIMIGOS = [
  { name: 'Slime Esmeralda', bioma: 'campo', modelo: 'slime', color: 0x10b981, hp: 48, atk: 12, xp: 20, ouro: 2, elemento: 'fisico', afinidades: { fogo: 'fraco', vento: 'resiste' },
    golpe: { preparoMs: 400, avancoMs: 260, ritmo: [] } },
  { name: 'Slime Cobalto', bioma: 'campo', modelo: 'slime', color: 0x3b82f6, hp: 58, atk: 15, xp: 26, ouro: 4, elemento: 'raio', afinidades: { vento: 'fraco', raio: 'resiste' },
    golpe: { preparoMs: 400, avancoMs: 260, ritmo: [] } },
  { name: 'Slime Rubi', bioma: 'campo', modelo: 'slime', color: 0xe11d48, hp: 66, atk: 18, xp: 32, ouro: 6, elemento: 'fogo', afinidades: { gelo: 'fraco', fogo: 'resiste' },
    golpe: { preparoMs: 400, avancoMs: 260, ritmo: [] } },
  { name: 'Javali Bravo', bioma: 'campo', modelo: 'javali', hp: 62, atk: 16, xp: 28, ouro: 4, elemento: 'fisico', afinidades: { raio: 'fraco', trevas: 'fraco' },
    golpe: { preparoMs: 560, avancoMs: 200, ritmo: [] } },

  { name: 'Escorpião Dourado', bioma: 'deserto', modelo: 'escorpiao', hp: 64, atk: 18, xp: 34, ouro: 6, elemento: 'trevas', afinidades: { gelo: 'fraco', luz: 'fraco', trevas: 'anula' },
    golpe: { preparoMs: 300, avancoMs: 260, ritmo: [] } },
  { name: 'Cacto Andante', bioma: 'deserto', modelo: 'cacto', hp: 84, atk: 15, xp: 36, ouro: 6, elemento: 'fisico', afinidades: { fogo: 'fraco', raio: 'anula', fisico: 'resiste' },
    golpe: { preparoMs: 620, avancoMs: 320, ritmo: [600] } },

  { name: 'Lobo Cinzento', bioma: 'floresta', modelo: 'lobo', hp: 62, atk: 20, xp: 36, ouro: 6, elemento: 'fisico', afinidades: { raio: 'fraco', trevas: 'resiste' },
    golpe: { preparoMs: 280, avancoMs: 220, ritmo: [520] } },
  { name: 'Cogumelo Pulão', bioma: 'floresta', modelo: 'cogumelo', hp: 78, atk: 16, xp: 36, ouro: 6, elemento: 'trevas', afinidades: { fogo: 'fraco', vento: 'fraco', trevas: 'absorve' },
    golpe: { preparoMs: 480, avancoMs: 380, ritmo: [] } },

  { name: 'Pinguim Bravo', bioma: 'gelo', modelo: 'pinguim', hp: 72, atk: 21, xp: 42, ouro: 8, elemento: 'gelo', afinidades: { raio: 'fraco', trevas: 'fraco', gelo: 'anula' },
    golpe: { preparoMs: 360, avancoMs: 240, ritmo: [700] } },
  { name: 'Golem de Gelo', bioma: 'gelo', modelo: 'golem', hp: 120, atk: 24, xp: 58, ouro: 10, elemento: 'gelo', afinidades: { fogo: 'fraco', gelo: 'absorve', fisico: 'resiste' },
    golpe: { preparoMs: 760, avancoMs: 340, ritmo: [980] } },

  { name: 'Morcego de Brasa', bioma: 'vulcao', modelo: 'morcego', hp: 66, atk: 25, xp: 50, ouro: 8, elemento: 'fogo', afinidades: { luz: 'fraco', gelo: 'fraco', fogo: 'absorve' },
    golpe: { preparoMs: 260, avancoMs: 300, ritmo: [640] } },
  { name: 'Siri de Magma', bioma: 'vulcao', modelo: 'caranguejo', hp: 110, atk: 23, xp: 56, ouro: 10, elemento: 'fogo', afinidades: { gelo: 'fraco', fogo: 'anula', raio: 'reflete', fisico: 'resiste' },
    golpe: { preparoMs: 520, avancoMs: 280, ritmo: [600] } }
];

export const inimigosDoBioma = (bioma) => INIMIGOS.filter((i) => i.bioma === bioma);

// Quantos há em cada bioma. Dentro dele, os primeiros da lista acima moram perto das casas; os últimos, longe.
export const INIMIGOS_POR_BIOMA = { campo: 16, floresta: 12, deserto: 12, gelo: 12, vulcao: 12 };
// Eles percebem o grupo a 7,5: quem anda pela estrada ou perto das casas não é perseguido.
export const DISTANCIA_SEGURA = 10;
export const DISTANCIA_DA_ESTRADA = 8;
