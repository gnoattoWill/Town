// O Herói: 256 triângulos e 4 cabeças de altura. Frente em +Z, medidas em blocos.
// Cada peça gira em torno da sua junta. "pos" é o lugar da junta dentro da peça "pai".
// Tubo: anéis de baixo para cima, [altura, meia largura, meia profundidade, avanço].
// "area" é o pedaço da textura: [x, y, largura, altura], em pixels.

export const TEXTURA_PX = 128;

const BRACO = {
  forma: 'tubo', lados: 4, tampaCima: true, area: [0, 88, 32, 24],
  aneis: [[-0.26, 0.058, 0.062], [0.05, 0.076, 0.08]]
};
const ANTEBRACO = {
  forma: 'tubo', lados: 4, tampaBaixo: true, area: [32, 88, 32, 32], pos: [0, -0.24, 0],
  aneis: [[-0.32, 0.064, 0.078], [-0.2, 0.05, 0.054], [0.02, 0.057, 0.061]]
};
const COXA = {
  forma: 'tubo', lados: 4, area: [64, 88, 32, 32],
  aneis: [[-0.39, 0.076, 0.082], [0.04, 0.094, 0.1]]
};
const CANELA = {
  forma: 'tubo', lados: 4, tampaBaixo: true, tampaCima: true, area: [96, 88, 32, 40], pos: [0, -0.37, 0],
  aneis: [[-0.43, 0.086, 0.15, 0.05], [-0.32, 0.07, 0.076], [0.03, 0.08, 0.086]]
};

export const PECAS = [
  {
    nome: 'tronco', forma: 'tubo', lados: 6, tampaBaixo: true, tampaCima: true, area: [0, 48, 96, 40], pos: [0, 0.8, 0],
    aneis: [[-0.12, 0.2, 0.15], [0.1, 0.155, 0.11], [0.38, 0.205, 0.14], [0.49, 0.175, 0.12], [0.56, 0.085, 0.08]]
  },
  {
    nome: 'cabeca', pai: 'tronco', forma: 'tubo', lados: 8, quinaNaFrente: true, tampaBaixo: true, tampaCima: true,
    area: [0, 0, 128, 48], pos: [0, 0.55, 0],
    aneis: [[0, 0.1, 0.1, 0.03], [0.08, 0.18, 0.18], [0.3, 0.21, 0.205], [0.4, 0.12, 0.12, -0.02]]
  },
  {
    // Mechas do cabelo: [centro da base, meia largura, ponta]
    nome: 'cabelo', pai: 'cabeca', forma: 'pontas', area: [0, 112, 32, 16], pos: [0, 0, 0],
    pontas: [
      [[-0.09, 0.36, 0.1], 0.1, [-0.15, 0.25, 0.27]],
      [[0.07, 0.37, 0.11], 0.1, [0.05, 0.25, 0.28]],
      [[0.02, 0.36, 0.02], 0.11, [-0.05, 0.45, 0.08]],
      [[-0.1, 0.34, -0.06], 0.1, [-0.24, 0.41, -0.12]],
      [[0.1, 0.34, -0.06], 0.1, [0.24, 0.4, -0.12]],
      [[0, 0.33, -0.12], 0.11, [0.02, 0.42, -0.29]],
      [[0, 0.17, -0.14], 0.12, [0, 0.03, -0.27]]
    ]
  },
  { ...BRACO, nome: 'bracoD', pai: 'tronco', pos: [-0.25, 0.4, 0] },
  { ...ANTEBRACO, nome: 'antebracoD', pai: 'bracoD' },
  { ...BRACO, nome: 'bracoE', pai: 'tronco', pos: [0.25, 0.4, 0] },
  { ...ANTEBRACO, nome: 'antebracoE', pai: 'bracoE' },
  { ...COXA, nome: 'coxaD', pos: [-0.1, 0.8, 0] },
  { ...CANELA, nome: 'canelaD', pai: 'coxaD' },
  { ...COXA, nome: 'coxaE', pos: [0.1, 0.8, 0] },
  { ...CANELA, nome: 'canelaE', pai: 'coxaE' }
];

// Movimentos, em ms desde o começo.
// O braço está esticado de esticadoMs a seguraMs, quando o golpe acerta.
// O contra-ataque usa os mesmos tempos do soco.
export const SOCO = { preparoMs: 120, esticadoMs: 220, seguraMs: 400, fimMs: 780 };
// A esquiva e o parry começam no gesto e seguram até passar o fim da janela
export const ESQUIVA = { entraMs: 110, seguraMs: 340, fimMs: 620, saltoAlto: 0.28 };
export const PARRY = { entraMs: 60, seguraMs: 320, fimMs: 560 };
export const DANO = { entraMs: 60, seguraMs: 160, fimMs: 520 };
export const QUEDA = { entraMs: 60, caiMs: 620 }; // e fica no chão
