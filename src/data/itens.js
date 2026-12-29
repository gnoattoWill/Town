// Itens do jogo. "letra" é onde cada um começa na planta de src/data/sala.js.
// estilo: 'curta' ataca com uma mão, 'longa' com as duas (poses em src/core/empunhar.js).

export const TEXTURA_ESPADA_PX = 64;

// A origem é a mão direita e a lâmina sobe em +Y. O fio fica em Z, que é para onde ela corta.
const espada = (cabo, comeco, ponta, largura) => [
  {
    nome: 'lamina', forma: 'tubo', lados: 4, tampaCima: true, area: [0, 0, 16, 64],
    aneis: [[comeco, 0.014, largura], [ponta - largura * 2.4, 0.013, largura * 0.85], [ponta, 0.004, 0.008]]
  },
  {
    nome: 'guarda', forma: 'tubo', lados: 4, tampaBaixo: true, tampaCima: true, area: [16, 0, 16, 16],
    aneis: [[comeco - 0.05, 0.035, largura * 2.4], [comeco, 0.035, largura * 2.4]]
  },
  {
    nome: 'cabo', forma: 'tubo', lados: 4, tampaBaixo: true, area: [16, 16, 16, 48],
    aneis: [[cabo, 0.04, 0.045], [cabo + 0.05, 0.024, 0.028], [comeco - 0.05, 0.024, 0.028]]
  }
];

export const ITENS = {
  espadaCurta: {
    nome: 'Espada curta', descricao: 'Lâmina leve. Ataca com uma mão.', letra: 'c', estilo: 'curta',
    pecas: espada(-0.13, 0.12, 0.72, 0.045)
  },
  espadaLonga: {
    nome: 'Espada longa', descricao: 'Lâmina comprida. Ataca com as duas mãos.', letra: 'l', estilo: 'longa',
    pecas: espada(-0.24, 0.13, 1.25, 0.055)
  }
};

// Distância, em blocos do mundo, para aparecer a opção de pegar
export const ALCANCE_PEGAR = 1.7;
